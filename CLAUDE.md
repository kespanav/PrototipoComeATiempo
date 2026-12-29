# COME A TIEMPO — reglas del proyecto

Prototipo (Angular 21, standalone, signals, zoneless) de una aplicación web responsiva (celular, tablet
y PC) para registrar alimentos del hogar, recordar **revisarlos** y consultar una guía educativa de
conservación. Con `core/config/supabase-public.mjs` lleno (expuesto por `supabase.config.ts`), los datos viven en **Supabase** y se comparten
entre dispositivos; si no, en `localStorage` con datos semilla (modo demo; las pruebas usan este modo).

## 1. Reglas de contenido (obligatorias, no se negocian)

1. La app es **educativa y preventiva**. Nunca afirma que un alimento es "seguro", "apto",
   "peligroso" o "vencido", ni diagnostica nada.
2. Los recordatorios **invitan a revisar**; no certifican nada.
3. Los colores de estado solo describen registro/revisión (se **calculan**, no se guardan:
   `core/utils/review-status.utils.ts`):
   - `Nuevo` (registrado hace < 24 h) · `Al día` (revisión en > 2 días)
   - `Revisión próxima` (≤ 2 días) · `Pendiente de revisión` (la fecha ya pasó; naranja, no rojo)
4. `<app-safety-disclaimer />` visible en Inicio, Agregar alimento, Recordatorios, Planificador y Consejos.
5. Cada consejo de la guía lleva fuente (nombre + enlace): OMS, FAO o FoodSafety.gov (FoodKeeper).
   Nada de tiempos exactos inventados.
6. **Recetas y salud:** la app no diagnostica ni indica tratamientos; la persona marca lo que un
   profesional ya le dijo. Cada condición (`core/data/health-conditions.ts`) lleva orientación
   general y fuente oficial en español (MedlinePlus, NIDDK o CDC), y siempre se muestra que no
   reemplaza al médico o nutricionista. Con varias condiciones, solo recetas que cumplan **todas**.
   Nunca "apta para hipertensos": se dice "toma en cuenta recomendaciones generales para…".
   Un alimento con la revisión pasada se marca "por revisar", no se sugiere como listo para usar.
7. Textos de la interfaz en **español**, simples y amables. Código en **inglés**.

## 2. Roles, cuentas y sesiones

- `administrador`: controla **la aplicación** (usuarios, contraseñas, accesos, bloqueos, restablecer
  datos). No ve ni modifica los alimentos. `responsable`: usa todo lo del hogar y gestiona la familia.
  `integrante`: usa lo del hogar y solo elimina lo que registró.
- Los permisos viven **solo** en `core/auth/role-permissions.ts` (`ROLE_PERMISSIONS`). Usar
  `RoleService.can()`, `*appHasPermission="'permiso'"` en plantillas de páginas, y `roleGuard` +
  `data: { roles: rolesWith('permiso') }` en rutas. Nunca `if (rol === …)` regados por los componentes.
  Las rutas del hogar están en `features/household-area.routes.ts`; las de administración, en `features/users/`.
- El rol sale de la cuenta con la que se entra (no hay selector de rol). Cuenta (`AccountService`) y
  persona de Familia (`HouseholdService`) son distintas y se unen por `memberId`; el nombre y el rol
  están en la persona. Eliminar una cuenta no borra a la persona ni sus alimentos.
- Sesión = registro abierto en `AccessLogService`; su id vive en `sessionStorage` (una por pestaña).
  Cerrarla desde Administración saca a la persona al instante en otras pestañas del mismo navegador.
- Las contraseñas nunca se guardan ni se muestran. Con Supabase las comprueba **Supabase Auth** (el usuario
  se convierte en correo con `core/utils/account-email.utils.ts`); sin Supabase solo se guarda su hash con sal
  (`core/utils/password.utils.ts`), que es una **demostración**, no seguridad real.
- Crear, renombrar, borrar cuentas o cambiar contraseñas ajenas necesita la clave secreta: lo hace la función
  `api/admin-users.mjs` (variables `SUPABASE_URL` y `SUPABASE_SECRET_KEY` de Vercel), llamada por
  `AdminApiService`. La clave secreta nunca va en el código ni en el navegador.

## 3. Límites de líneas (verificar con `npm run check:lines`)

| Tipo                                   | Máx. |
|----------------------------------------|-----:|
| Componente `.ts`                       | 120 |
| Plantilla `.html`                      | 100 |
| Estilos `.scss` de componente          | 120 |
| Servicio / repositorio `.ts`           | 150 |
| Modelos, enums, utils, pipes, guards   |  80 |
| Archivos de rutas                      |  60 |
| Datos semilla (`core/data/*`)          | 150 |

Si un archivo se pasa: dividir en subcomponentes, utils o estilos globales reutilizables.

## 4. Arquitectura

- **Un componente = una carpeta** con `.ts`, `.html`, `.scss` (inline solo si son 1–3 líneas).
  `ChangeDetectionStrategy.OnPush` siempre. `input()`, `output()`, `model()`, `computed()`, `inject()`.
- `pages/` = smart (inyectan servicios). `components/` = presentacionales (**sin servicios**, solo
  `input()`/`output()`). La lógica (estados, filtros, estadísticas) va en servicios o `core/utils`.
- **Herencia de layout:** `MainLayoutComponent` (sidebar + topbar + bottom-nav + outlet) envuelve
  todas las rutas internas; `AuthLayoutComponent` envuelve el login. Los ítems del menú salen solo
  de `layout/navigation.config.ts`.
- **Herencia de datos:** cada servicio de dominio extiende
  `BaseLocalRepository<T>` (`core/services/storage/`), que implementa `Repository<T>`.
  `storageKey` se implementa como **getter** y `seed()` devuelve los datos de demo.
  Con Supabase, tras el login `DataSyncService` conecta cada repositorio a su tabla (`RemoteTable`):
  carga, guarda las diferencias y recibe en vivo los cambios de otros dispositivos.
  Tablas y permisos (RLS) en `supabase/schema.sql`: cada hogar ve solo lo suyo, el administrador ve cuentas
  y accesos (no alimentos) y `health_profiles` solo su dueño. Datos de ejemplo: `npm run seed:supabase`.
- Casos de uso que tocan alimentos + recordatorios: `FoodActionsService`. Recetas ↔ compras ↔
  inventario: `PurchaseService` (marcar comprado crea el alimento; desmarcar lo retira).
  Marcar una receta como preparada: `RecipePreparationService` (descuenta con confirmación; solo se
  deshace la última). Cada ingrediente lleva `use: [cantidad, unidad]` y las equivalencias
  aproximadas entre unidades están en `same` de `core/data/products.ts`.
- **Dos inventarios:** productos comprados (`/inventario`) y comidas preparadas (`/inventario/preparadas`).
  El tipo se **calcula** con `kindOf()` (`core/utils/food-kind.utils.ts`), no se guarda. Al marcar una
  receta como preparada se puede guardar una parte, que entra en comidas preparadas.
- **Subir hoja** (Compras): La foto o el PDF (máx. 3 MB) va a la función de Vercel
  `api/read-list.mjs`, que consulta a Gemini; `ListReaderService` la llama. La clave vive solo en la
  variable `GEMINI_API_KEY` de Vercel: nunca en el código ni en el navegador. Lo leído siempre se
  corrige y confirma antes de agregarlo, y la pantalla avisa que el archivo sale del dispositivo.
  Probar la función con `npm run test:api` (Gemini simulado).
- **Asistente de cocina** (Recetas): `api/recipe-chat.mjs` reutiliza `GEMINI_API_KEY`. Solo recibe el texto
  culinario, valida su alcance y devuelve una receta estructurada. `RecipeChatService` la consulta;
  `chat-stock.utils.ts` compara cantidades localmente (sin enviar inventario ni condiciones de salud).
  Con condiciones de salud activas solo se muestran las recetas del catálogo revisado.
- **Juego saludable** (`/juego`, ahorcado): la partida está en `GameService` y los puntajes del hogar (récords y
  ranking) en `GameScoreService` (tabla `game_scores`). Cada palabra de `core/data/game-questions.ts` solo repite la
  orientación general de su condición, y al terminarla se muestra esa fuente oficial. Reglas y puntos: `hangman.utils.ts`.
  Las animaciones compartidas están en `src/styles/_animations.scss` (se apagan con movimiento reducido).
- **Música de fondo** (botón de la barra superior): `MusicPlayerService` (un solo audio para toda la app, nunca
  arranca solo y se detiene al salir) y `MusicLibraryService` (lista). Las canciones son **originales**, generadas con
  `python scripts/music/compose.py` en `public/music`; con Supabase, la lista sale de `music_tracks` y los archivos del
  bucket público `music` (`npm run music:supabase`). No agregar música descargada de internet sin licencia libre.
- Refrigerador ⇄ congelador: `FoodActionsService.move()`; los destinos posibles, en `SWAP_LOCATION` (`labels.ts`).
- Comparar nombres de alimentos: `core/utils/product.utils.ts` con el catálogo `core/data/products.ts`.
- Sin `any`, sin `console.log`, sin librerías de UI ni de gráficos. Íconos: Material Symbols Rounded.
- Nada duplicado: lo que se repite va a `shared/` o `core/` (o a `src/styles/_utilities.scss`).

## 5. Estilos y responsive

- Mobile-first con mixins de `src/styles/_mixins.scss` (`mq.sm 480`, `mq.md 768`, `mq.lg 1024`,
  `mq.xl 1280`); en componentes: `@use 'mixins' as mq;`.
- Tokens en `src/styles/_variables.scss` (CSS custom properties). Color principal, superficies y
  modo oscuro en `src/styles/_themes.scss` (`ThemeService` pone `data-theme`/`data-palette` en
  `<html>`). Nunca colores fijos (`#fff`, `rgb(...)`): texto en color principal →
  `--color-primary-text`; texto sobre fondo principal → `--color-on-primary`. Por defecto: claro + verde.
- ≥ 1024: sidebar fijo (colapsable). 768–1023: solo íconos. < 768: drawer + bottom-nav.
- Grillas con `minmax(0, 1fr)`; objetivos táctiles ≥ 44 px; inputs de 16 px.
- Probar en 360, 390, 768, 1024 y 1440 px sin scroll horizontal.

## 6. Convenciones

Archivos `kebab-case` con sufijos (`.component`, `.service`, `.pipe`, `.guard`, `.model`),
clases `PascalCase`, alias `@core/*`, `@shared/*`, `@layout/*`, `@features/*`. Barrels `index.ts`
en `core/models` y `shared/components`. JSDoc solo en clases base, servicios y funciones no obvias.
