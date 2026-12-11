# COME A TIEMPO — reglas del proyecto

Prototipo **solo frontend** (Angular 21, standalone, signals, zoneless) de una aplicación web
responsiva (celular, tablet y PC) para registrar alimentos del hogar, recordar **revisarlos** y
consultar una guía educativa de conservación. Los datos viven en `localStorage` con datos semilla.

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
6. Textos de la interfaz en **español**, simples y amables. Código en **inglés**.

## 2. Roles

`administrador` e `integrante`. Los permisos viven **solo** en `core/auth/role-permissions.ts`
(`ROLE_PERMISSIONS`). Usar `RoleService.can()`, `*appHasPermission="'permiso'"` en plantillas de
páginas, y `roleGuard` + `data: { roles: rolesWith('permiso') }` en rutas. Nunca `if (rol === …)`
regados por los componentes. El rol se cambia desde el topbar (selector "Ver como").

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
  Para Supabase: crear `BaseSupabaseRepository<T>` y cambiar los providers en `app.config.ts`
  (ver comentarios `// TODO(supabase):`).
- Casos de uso que tocan alimentos + recordatorios: `FoodActionsService`.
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
