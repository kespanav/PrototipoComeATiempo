-- COME A TIEMPO · tablas y permisos de Supabase.
-- Se ejecuta una vez en Supabase → SQL Editor → New query → Run.
-- Volver a ejecutarlo no borra datos: solo vuelve a crear funciones y permisos.
--
-- Idea general:
--   * Cada cuenta (auth.users) tiene una fila en `accounts` que dice a qué hogar pertenece y
--     qué persona de la familia es. El rol sale de esa persona; sin persona = administrador.
--   * Cada colección del hogar es una tabla con (household_id, id, data jsonb).
--   * Row Level Security: cada familia ve solo lo suyo; el administrador ve cuentas y accesos,
--     no los alimentos; "Mi salud" lo ve solo su dueño.
--   * Crear, borrar cuentas o cambiar contraseñas de otros lo hace la función de Vercel
--     `api/admin-users.mjs` con la clave secreta, nunca el navegador.

-- 1. Hogares y cuentas --------------------------------------------------------------------------

create table if not exists public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Mi hogar',
  created_at timestamptz not null default now()
);

create table if not exists public.accounts (
  id uuid primary key references auth.users (id) on delete cascade,
  household_id uuid references public.households (id) on delete set null,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.household_members (
  household_id uuid not null references public.households (id) on delete cascade,
  id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (household_id, id)
);

-- 2. Quién es la persona que hace la consulta -------------------------------------------------
-- security definer: leen las tablas sin pasar por sus permisos (si no, se llamarían a sí mismas).

create or replace function public.app_household() returns uuid
language sql stable security definer set search_path = public as $$
  select a.household_id from public.accounts a
  where a.id = auth.uid() and not coalesce((a.data ->> 'blocked')::boolean, false);
$$;

create or replace function public.app_member() returns text
language sql stable security definer set search_path = public as $$
  select a.data ->> 'memberId' from public.accounts a
  where a.id = auth.uid() and not coalesce((a.data ->> 'blocked')::boolean, false);
$$;

-- 'administrador', 'responsable', 'integrante' o null (sin cuenta o bloqueada).
create or replace function public.app_role() returns text
language sql stable security definer set search_path = public as $$
  select case
    when coalesce((a.data ->> 'blocked')::boolean, false) then null
    when a.data ->> 'memberId' is null then 'administrador'
    else (select m.data ->> 'role' from public.household_members m
          where m.household_id = a.household_id and m.id = a.data ->> 'memberId')
  end
  from public.accounts a where a.id = auth.uid();
$$;

revoke execute on function public.app_household(), public.app_member(), public.app_role() from public, anon;
grant execute on function public.app_household(), public.app_member(), public.app_role() to authenticated;

create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- 3. Colecciones del hogar ---------------------------------------------------------------------

do $$
declare t text;
begin
  foreach t in array array['foods', 'reminders', 'shopping_items', 'meal_plan', 'waste_records', 'prepared_recipes',
                           'game_scores'] loop
    execute format(
      'create table if not exists public.%I (
         household_id uuid not null default public.app_household() references public.households (id) on delete cascade,
         id text not null,
         data jsonb not null,
         updated_at timestamptz not null default now(),
         primary key (household_id, id))', t);
    execute format('drop policy if exists "familia" on public.%I', t);
    execute format(
      'create policy "familia" on public.%I for all to authenticated
         using (household_id = public.app_household() and public.app_role() in (''responsable'', ''integrante''))
         with check (household_id = public.app_household() and public.app_role() in (''responsable'', ''integrante''))', t);
  end loop;
end $$;

-- 4. Accesos y Mi salud ------------------------------------------------------------------------

create table if not exists public.access_log (
  id text primary key,
  user_id uuid default auth.uid() references auth.users (id) on delete set null,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.health_profiles (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  conditions text[] not null default '{}',
  updated_at timestamptz not null default now()
);

-- 5. Permisos (Row Level Security) -------------------------------------------------------------

do $$
declare t text;
begin
  foreach t in array array['households', 'accounts', 'household_members', 'foods', 'reminders', 'shopping_items',
                           'meal_plan', 'waste_records', 'prepared_recipes', 'game_scores', 'access_log',
                           'health_profiles'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    -- La clave secreta (service_role) se salta los permisos RLS, pero igual necesita acceso a la tabla:
    -- la usan `npm run seed:supabase` y la función de Vercel de cuentas.
    execute format('grant select, insert, update, delete on public.%I to service_role', t);
    if t <> 'households' then
      execute format('drop trigger if exists touch_updated_at on public.%I', t);
      execute format('create trigger touch_updated_at before update on public.%I
                      for each row execute function public.touch_updated_at()', t);
    end if;
  end loop;
end $$;

drop policy if exists "ver hogar" on public.households;
create policy "ver hogar" on public.households for select to authenticated
  using (id = public.app_household() or public.app_role() = 'administrador');
drop policy if exists "renombrar hogar" on public.households;
create policy "renombrar hogar" on public.households for update to authenticated
  using (id = public.app_household() and public.app_role() = 'responsable')
  with check (id = public.app_household() and public.app_role() = 'responsable');

-- Las cuentas solo se crean y se borran desde la función de Vercel (clave secreta).
drop policy if exists "ver cuentas" on public.accounts;
create policy "ver cuentas" on public.accounts for select to authenticated
  using (id = auth.uid() or public.app_role() = 'administrador'
         or (household_id = public.app_household() and public.app_role() is not null));
drop policy if exists "admin edita cuentas" on public.accounts;
create policy "admin edita cuentas" on public.accounts for update to authenticated
  using (public.app_role() = 'administrador') with check (public.app_role() = 'administrador');

drop policy if exists "ver familia" on public.household_members;
create policy "ver familia" on public.household_members for select to authenticated
  using ((household_id = public.app_household() and public.app_role() in ('responsable', 'integrante'))
         or public.app_role() = 'administrador');
drop policy if exists "gestionar familia" on public.household_members;
create policy "gestionar familia" on public.household_members for all to authenticated
  using ((household_id = public.app_household() and public.app_role() = 'responsable')
         or public.app_role() = 'administrador')
  with check ((household_id = public.app_household() and public.app_role() = 'responsable')
              or public.app_role() = 'administrador');

drop policy if exists "ver accesos" on public.access_log;
create policy "ver accesos" on public.access_log for select to authenticated
  using (user_id = auth.uid() or public.app_role() = 'administrador');
drop policy if exists "abrir mi acceso" on public.access_log;
create policy "abrir mi acceso" on public.access_log for insert to authenticated
  with check (user_id = auth.uid() and public.app_role() is not null);
drop policy if exists "cerrar accesos" on public.access_log;
create policy "cerrar accesos" on public.access_log for update to authenticated
  using (user_id = auth.uid() or public.app_role() = 'administrador')
  with check (user_id = auth.uid() or public.app_role() = 'administrador');
drop policy if exists "admin borra accesos" on public.access_log;
create policy "admin borra accesos" on public.access_log for delete to authenticated
  using (public.app_role() = 'administrador');

-- Datos sensibles: nadie más, ni el administrador, puede leerlos.
drop policy if exists "solo su dueño" on public.health_profiles;
create policy "solo su dueño" on public.health_profiles for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 6. Cambios en vivo (Realtime): otros celulares ven los cambios al instante --------------------

do $$
declare t text;
begin
  foreach t in array array['accounts', 'household_members', 'foods', 'reminders', 'shopping_items', 'meal_plan',
                           'waste_records', 'prepared_recipes', 'game_scores', 'access_log'] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;

-- 7. Música de fondo -----------------------------------------------------------------------------
-- La lista es la misma para todos; los archivos están en el bucket público "music".
-- Las canciones se suben con `npm run music:supabase` (clave secreta); desde la app solo se leen.

create table if not exists public.music_tracks (
  id text primary key,
  position int not null default 0,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.music_tracks enable row level security;
revoke all on public.music_tracks from anon;
grant select on public.music_tracks to authenticated;
grant select, insert, update, delete on public.music_tracks to service_role;

drop policy if exists "escuchar musica" on public.music_tracks;
create policy "escuchar musica" on public.music_tracks for select to authenticated using (true);

drop trigger if exists touch_updated_at on public.music_tracks;
create trigger touch_updated_at before update on public.music_tracks
  for each row execute function public.touch_updated_at();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('music', 'music', true, 5242880, array['audio/mpeg'])
on conflict (id) do update
  set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

