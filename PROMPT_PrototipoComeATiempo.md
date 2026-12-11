# SUPER PROMPT — Prototipo "COME A TIEMPO" en Angular

> Copia todo lo que está debajo de la línea y pégalo en Claude (escritorio) con la carpeta
> `C:\Users\Usuario\Desktop\PrototipoComeATiempo` conectada.

---

## 0. Rol y forma de trabajar

Actúa como **desarrollador frontend senior especializado en Angular** y arquitecto de software.
Vas a construir un **prototipo de APLICACIÓN WEB, 100 % responsiva (celular, tablet y PC)**, navegable y funcional, de la aplicación
**COME A TIEMPO** dentro de la carpeta:

```
C:\Users\Usuario\Desktop\PrototipoComeATiempo
```

En esa carpeta solo están este prompt y la carpeta `referencia/` con las imágenes de cómo debe
verse la pantalla de Inicio en cada tamaño: `ComeATiempo_Responsive.png` (resumen de todo),
`ComeATiempo_Inicio_PC.png`, `ComeATiempo_Inicio_Tablet.png`, `ComeATiempo_Inicio_Celular.png` y
`ComeATiempo_Inicio_Celular_Menu.png` (menú ☰ abierto en celular).
**Míralas antes de empezar** y respeta ese diseño (colores, menú lateral, topbar con selector de
rol, tarjetas, barra inferior en celular). Crea el proyecto **directamente en esa carpeta** (no en
una subcarpeta) sin borrar esos archivos.

**Es SOLO FRONTEND.** No hay backend, ni API, ni base de datos real en esta etapa.

Trabaja por fases y **no pases a la siguiente fase sin que `ng build` compile sin errores ni warnings**.
Al terminar cada fase, dame un resumen corto: archivos creados y cómo probar lo nuevo.
No me pidas confirmación entre fases salvo que algo falle y haya que decidir.

---

## 1. Contexto del producto (resumen del documento del cliente)

- **Nombre:** COME A TIEMPO
- **Eslogan:** *"Tus alimentos bajo control, tu familia protegida."*
- **Qué es:** herramienta para registrar los alimentos que hay en casa (qué se guardó, cuándo se
  compró/preparó/abrió, dónde se almacenó), programar recordatorios para **revisarlos**, y consultar
  contenido **educativo** sobre conservación e higiene alimentaria.
- **Quién la propone:** estudiantes de Enfermería (promoción de la salud y prevención de
  enfermedades transmitidas por alimentos).
- **Público:** familias, estudiantes, personas que viven solas, pequeños negocios de comida.
- **Decisión técnica:** es una **aplicación web** (se abre en el navegador), **no app nativa**, pero debe
  verse y usarse **igual de bien en celular que en PC**. La mayoría de usuarios la abrirá desde el
  celular, así que el diseño es **mobile-first**. Ver sección 7.1.
  En una fase posterior el backend será **Supabase** y los recordatorios llegarán por correo.
  **En este prototipo NO se conecta Supabase**: los datos se guardan en `localStorage` con datos
  semilla, pero la capa de datos debe quedar lista para cambiarla a Supabase sin tocar componentes.

### 1.1 Reglas de contenido OBLIGATORIAS (vienen del documento, no se negocian)

1. La app es **educativa y preventiva**. **Nunca** afirma que un alimento es "seguro", "apto",
   "peligroso" o "vencido". Nunca diagnostica nada.
2. Los recordatorios **invitan a revisar** el alimento; **no certifican** su seguridad.
3. Los colores de estado distinguen **solo** situaciones de registro/revisión:
   - `Nuevo` (registrado hace menos de 24 h)
   - `Al día` (revisión programada en más de 2 días)
   - `Revisión próxima` (revisión en 2 días o menos)
   - `Pendiente de revisión` (la fecha de revisión ya pasó)
   Prohibido usar etiquetas o colores que signifiquen "seguro / peligroso".
4. Debe existir un **aviso visible reutilizable** (componente `safety-disclaimer`) en Inicio,
   Agregar alimento, Recordatorios, Planificador y Recetas con este texto:
   *"COME A TIEMPO te ayuda a organizarte y a recordar revisar tus alimentos. No certifica que un
   alimento sea seguro. Comprueba sus condiciones y sigue las recomendaciones oficiales. Si tienes
   dudas, no lo consumas."*
5. Todo consejo de la Guía de conservación lleva su **fuente** (nombre + enlace). Usa solo
   información general y prudente basada en:
   - OMS – Cinco claves para la inocuidad de los alimentos: https://www.who.int/es/news-room/fact-sheets/detail/food-safety
   - FAO – Inocuidad y calidad de los alimentos: https://www.fao.org/food-safety/es/
   - FoodSafety.gov – FoodKeeper: https://www.foodsafety.gov/keep-food-safe/foodkeeper-app
   No inventes tiempos exactos de conservación; si mencionas uno, que sea genérico y con fuente.
6. Todo el texto de la interfaz va en **español**, con lenguaje simple y amable.

---

## 1.2 Roles (2 roles) y selector de rol en la parte superior

La app tiene **2 roles**, que salen del "Perfil familiar" del documento:

| Permiso                                                 | Administrador del hogar | Integrante |
|---------------------------------------------------------|:-----------------------:|:----------:|
| Ver Inicio, Inventario, Recordatorios, Consejos         | ✅ | ✅ |
| Agregar y editar alimentos                              | ✅ | ✅ |
| Eliminar alimentos                                       | ✅ | Solo los que él registró |
| Marcar recordatorios como revisados / posponer          | ✅ | ✅ |
| Lista de compras, Planificador, Registro de desperdicio | ✅ | ✅ |
| Gestionar Familia (agregar/quitar integrantes, roles)   | ✅ | ❌ (solo ve la lista) |
| Ajustes: restablecer datos de demostración              | ✅ | ❌ |
| Ajustes: modo sencillo y nombre visible                 | ✅ | ✅ |

**Como es prototipo, el cambio de rol va ARRIBA, en el topbar**, visible en todas las pantallas:

- Una etiqueta `PROTOTIPO` (borde punteado naranja) + texto "Ver como:" + **control segmentado**
  `[Administrador] [Integrante]` (en celular solo el segmentado, sin la etiqueta ni el texto).
- Al cambiar de rol: se actualiza el avatar/nombre del topbar al usuario de demo de ese rol
  (María Pérez – Administradora / Luis Pérez – Integrante), el menú oculta o bloquea lo que no
  corresponde, se muestra un toast "Ahora ves la app como Integrante" y, si la ruta actual ya no
  está permitida, se redirige a `/inicio`.
- Implementación:
  - `core/models/role.model.ts` → `type Role = 'administrador' | 'integrante'`.
  - `core/services/role.service.ts` → signal `currentRole`, `setRole()`, `can(permission)`;
    persiste en `localStorage`. Los permisos se definen en un mapa `ROLE_PERMISSIONS`
    (`core/auth/role-permissions.ts`), nunca con `if` regados por los componentes.
  - `core/guards/role.guard.ts` → guard funcional que lee `data: { roles: [...] }` de la ruta.
  - `shared/directives/has-permission.directive.ts` → `*appHasPermission="'family:manage'"` para
    ocultar botones en las plantillas.
  - Cada ítem de `navigation.config.ts` lleva `roles?: Role[]`; el sidebar no muestra (o muestra
    con candado) lo que el rol no puede usar.
  - `layout/topbar/components/role-switcher/` → componente presentacional del segmentado.
- El login simulado sigue existiendo, pero el rol se cambia desde el topbar sin volver a iniciar sesión.

---

## 2. Stack y configuración

- **Angular última versión estable** con **standalone components** (sin NgModules).
- **Signals** (`signal`, `computed`, `input()`, `output()`, `inject()`) para el estado.
- Nueva sintaxis de plantillas: `@if`, `@for` (con `track`), `@switch`, `@defer` donde aporte.
- `ChangeDetectionStrategy.OnPush` en **todos** los componentes.
- **Reactive Forms** tipados para todos los formularios, con validaciones y mensajes de error.
- **SCSS** con variables CSS (custom properties) para el tema. **Sin Bootstrap, sin Tailwind y sin
  Angular Material**: el layout y los componentes son propios.
- Íconos: **Material Symbols Rounded** cargado por `<link>` en `index.html` (solo la fuente).
- Fuente: una sans-serif legible de Google Fonts (por ejemplo *Nunito* o *Poppins*).
- Rutas con **lazy loading** (`loadComponent` / `loadChildren`) por cada feature.
- TypeScript en modo `strict`. Prohibido `any`.

### Comando de creación (ejecútalo dentro de la carpeta vacía)

```bash
npx @angular/cli@latest new come-a-tiempo --directory . --style=scss --routing --ssr=false --skip-git --skip-tests=false
```

Después configura en `angular.json` los budgets por defecto y agrega alias de rutas en
`tsconfig.json`:

```json
"paths": {
  "@core/*":     ["src/app/core/*"],
  "@shared/*":   ["src/app/shared/*"],
  "@layout/*":   ["src/app/layout/*"],
  "@features/*": ["src/app/features/*"]
}
```

---

## 3. Reglas de código (calidad y tamaño de archivos)

**Límites máximos por archivo (si se pasa, divide en subcomponentes, servicios o utilidades):**

| Tipo de archivo                         | Máximo de líneas |
|-----------------------------------------|------------------|
| Componente `.ts`                        | 120              |
| Plantilla `.html`                       | 100              |
| Estilos `.scss` de componente           | 120              |
| Servicio / repositorio `.ts`            | 150              |
| Modelos, enums, utils, pipes, guards    | 80               |
| Archivos de rutas                       | 60               |
| Datos semilla (`mock-*.ts`)             | 150              |

Reglas:

1. **Un componente = una carpeta** con `.ts`, `.html` y `.scss` separados. Nada de plantillas ni
   estilos inline (salvo componentes de 1–3 líneas de HTML, como un ícono).
2. **Separación estricta de responsabilidades:**
   - `pages/` = componentes "smart": inyectan servicios, manejan estado y navegación.
   - `components/` = componentes "dumb"/presentacionales: solo `input()` y `output()`, sin servicios.
   - La lógica de negocio (cálculo de estados, filtros, estadísticas) vive en **servicios o utils**,
     nunca en plantillas.
3. **Nada de código duplicado:** si algo se repite dos veces, va a `shared/` o `core/`.
4. Nombres en **inglés** para código (archivos, clases, variables); textos visibles en **español**.
5. Archivos en `kebab-case`, clases en `PascalCase`, sufijos Angular (`.component`, `.service`,
   `.pipe`, `.guard`, `.model`).
6. Cada carpeta de `models/` y de `shared/components/` tiene un `index.ts` (barrel) para importar limpio.
7. Comentarios JSDoc **solo** en clases base, servicios y funciones no obvias. Sin comentarios de relleno.
8. Accesibilidad: `aria-label` en botones de ícono, `label` asociado a cada input, foco visible,
   contraste AA, objetivos táctiles de al menos 44 px.
9. Sin `console.log` en el código final.

---

## 4. Herencia y reutilización (esto es clave)

### 4.1 Herencia de layout (el menú lateral se escribe UNA sola vez)

- `MainLayoutComponent` contiene **sidebar + topbar + bottom-nav (móvil) + `<router-outlet>`**.
- Todas las pantallas internas son **rutas hijas** de `MainLayoutComponent`, así heredan el menú
  sin repetir código.
- `AuthLayoutComponent` (sin menú) envuelve el login simulado.
- Los ítems del menú salen de **un único archivo** `layout/navigation.config.ts`
  (`label`, `icon`, `route`, `showInBottomNav`). Sidebar y bottom-nav leen de ahí.
- Responsivo:
  - **≥ 1024 px:** sidebar fijo expandido (con botón para colapsar a solo íconos).
  - **768–1023 px:** sidebar colapsado a íconos.
  - **< 768 px:** sidebar oculto (se abre como drawer desde el botón ☰ del topbar, con overlay) y
    **bottom-nav** con 5 accesos: Inicio, Inventario, Agregar (botón central destacado),
    Recordatorios, Consejos.
- El estado abierto/colapsado del sidebar lo maneja `LayoutService` (signal).

### 4.2 Herencia de clases (capa de datos)

- `core/services/storage/base-local-repository.ts`: **clase abstracta genérica**
  `BaseLocalRepository<T extends { id: string }>` con `items` (signal de solo lectura),
  `getAll()`, `getById()`, `create()`, `update()`, `remove()`, persistencia en `localStorage`
  bajo una `storageKey` abstracta y carga de datos semilla la primera vez (`seed()` abstracto).
- Cada servicio de dominio **extiende** esa clase y solo agrega lo propio:
  `FoodService`, `ReminderService`, `ShoppingListService`, `MealPlanService`,
  `WasteService`, `HouseholdService`.
- Define además una interfaz `Repository<T>` en `core/services/storage/repository.interface.ts`
  para que mañana exista `BaseSupabaseRepository<T>` que la implemente y se cambie en
  `app.config.ts` sin tocar componentes.

### 4.3 Componentes compartidos (en `shared/components/`)

`page-header`, `empty-state`, `status-badge`, `safety-disclaimer`, `confirm-dialog`,
`stat-card`, `search-bar`, `toast-container`, `form-field-error`, `icon`.

---

## 5. Modelo de datos (`core/models/`)

```ts
// enums
StorageLocation = 'refrigerador' | 'congelador' | 'despensa'
FoodCategory    = 'frutas' | 'verduras' | 'carnes' | 'lacteos' | 'granos' | 'preparados' | 'bebidas' | 'otros'
DateType        = 'compra' | 'preparacion' | 'apertura'
ReviewStatus    = 'nuevo' | 'al-dia' | 'revision-proxima' | 'pendiente-revision'
WasteReason     = 'mal-olor-o-aspecto' | 'olvidado' | 'se-preparo-de-mas' | 'mal-almacenado' | 'otro'

FoodItem        { id, name, category, quantity, unit, dateType, date, storedAt, location,
                  reviewDate, notes?, photoUrl?, addedBy, createdAt }
Reminder        { id, foodId, title, remindAt, done, createdAt }
Tip             { id, title, summary, body, category: 'higiene'|'refrigeracion'|'congelacion'|
                  'contaminacion-cruzada'|'sobras', icon, sourceName, sourceUrl }
ShoppingItem    { id, name, quantity?, bought, alreadyInInventory (calculado), createdAt }
MealPlanEntry   { id, day: 0-6, mealType: 'desayuno'|'almuerzo'|'cena', description, foodIds: string[] }
WasteRecord     { id, foodName, reason, date, notes? }
HouseholdMember { id, name, role: 'administrador'|'integrante', avatarColor }
UserPreferences { simpleMode: boolean, displayName: string }
```

El estado de revisión (`ReviewStatus`) **se calcula**, no se guarda:
`core/utils/review-status.utils.ts` → `getReviewStatus(item, now)`.

---

## 6. Pantallas y funcionalidades

Prioridad **MVP** (las 5 pantallas que pide el documento) y luego las extra.

### MVP
1. **Login simulado** (`/login`) — nombre del hogar + nombre de usuario; sin contraseña real.
   Guarda la sesión en `localStorage`. `authGuard` protege las rutas internas.
2. **Inicio / Dashboard** (`/inicio`) — logo, eslogan, saludo, `stat-card` (total de alimentos,
   revisiones próximas, pendientes de revisión), **accesos rápidos** (Agregar alimento, Inventario,
   Recordatorios, Consejos), **próximas revisiones** (las 3 más cercanas), **consejo del día**
   (rotativo por fecha) y `safety-disclaimer`.
3. **Agregar / editar alimento** (`/inventario/nuevo`, `/inventario/:id/editar`) — formulario corto:
   nombre*, categoría*, cantidad* + unidad, tipo de fecha* (compra/preparación/apertura), fecha y
   hora*, lugar de almacenamiento*, fecha de revisión*, notas, foto opcional (preview con
   `FileReader`, guardada como dataURL). Checkbox "Crear recordatorio de revisión" que crea el
   `Reminder` automáticamente. Enlace a la guía según el lugar elegido.
4. **Inventario** (`/inventario`) — lista en tarjetas (`food-card`) con `status-badge` de color;
   filtros por ubicación (tabs: Todos / Refrigerador / Congelador / Despensa), por estado y búsqueda
   por nombre; orden por fecha de revisión. Acciones: ver detalle, editar, eliminar (con
   `confirm-dialog`) y **"Marcar como desechado"** (abre el formulario del registro de desperdicio
   precargado). Detalle en `/inventario/:id`.
5. **Recordatorios** (`/recordatorios`) — secciones *Vencidos para revisar*, *Hoy*, *Próximos*,
   *Completados*. Marcar como revisado, posponer (+1 día), eliminar. Badge con contador en el menú.
   Simula la notificación con un **toast** al entrar a la app si hay revisiones pendientes.
   Texto del aviso: "Es momento de revisar: {alimento}. Comprueba sus condiciones antes de consumirlo."
6. **Consejos / Guía de conservación** (`/consejos`, `/consejos/:id`) — tarjetas filtrables por
   categoría (Higiene, Refrigeración, Congelación, Contaminación cruzada, Sobras), con al menos
   **10 consejos** basados en las 5 claves de la OMS, cada uno con su fuente y enlace.

### Funcionalidades extra (después del MVP)
7. **Lista de compras** (`/compras`) — agregar, marcar comprado, eliminar, "limpiar comprados".
   Si el producto ya existe en el inventario, mostrar aviso "Ya tienes esto en casa".
8. **Planificador de comidas** (`/planificador`) — semana (lunes a domingo) × desayuno/almuerzo/cena;
   al agregar una comida se pueden vincular alimentos del inventario. Muestra primero los alimentos
   con revisión próxima y el `safety-disclaimer`.
9. **Registro de desperdicio** (`/desperdicio`) — formulario (alimento, motivo, fecha, nota) e
   historial; resumen del mes con totales por motivo (barras simples en CSS, sin librerías).
10. **Perfil familiar** (`/familia`) — integrantes del hogar (agregar/quitar, rol), y en cada alimento
    se muestra quién lo registró. Simulado en local.
11. **Ajustes** (`/ajustes`) — **Modo sencillo** (letras más grandes, íconos grandes y menos
    elementos por pantalla; se aplica con una clase en `<body>` controlada por
    `UiPreferencesService`), nombre visible y botón "Restablecer datos de demostración".

Ruta por defecto: `''` → `/inicio`. Ruta comodín → página `not-found`.

---

## 7. Diseño visual

- Estilo limpio, cálido y amigable (salud + cocina). Mobile-first.
- Paleta sugerida (como variables en `styles/_variables.scss`):
  - Primario verde fresco `#2E9E6B`, primario oscuro `#1F7A52`
  - Acento naranja suave `#F29E4C`
  - Fondo `#F7FAF8`, superficie `#FFFFFF`, texto `#1E2A24`, texto secundario `#5B6B63`
  - Estados (solo revisión): nuevo `#3B82F6`, al día `#2E9E6B`, revisión próxima `#F2B33D`,
    pendiente de revisión `#E07A3F` (naranja, **no rojo alarma**)
- Bordes redondeados (12–16 px), sombras suaves, espaciado en escala de 4 px.
- Logo: genera un SVG simple propio (un plato o recipiente con un pequeño reloj) en
  `src/assets/logo.svg`.
- `styles/` global: `_variables.scss`, `_mixins.scss` (breakpoints), `_reset.scss`,
  `_typography.scss`, `_utilities.scss` y `styles.scss` que los importa con `@use`.

### 7.1 Responsive OBLIGATORIO (celular, tablet y PC)

Todas las pantallas, no solo Inicio, deben funcionar en **celular, tablet y PC** sin scroll horizontal.

- **Mobile-first:** los estilos base son para celular; se agregan cambios con `min-width` usando
  los mixins de `_mixins.scss`: `sm 480px`, `md 768px`, `lg 1024px`, `xl 1280px`.
- `index.html` con `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`
  y `theme-color` verde. Respetar `env(safe-area-inset-bottom)` en la bottom-nav.
- **Layout:** comportamiento de la sección 4.1 (sidebar fijo en PC, solo íconos en tablet, drawer
  + bottom-nav en celular). En celular el contenido deja espacio abajo para que la bottom-nav no
  tape nada.
- **Grillas:** usar `grid` con `minmax(0, 1fr)` y `min-width: 0` para que nada se desborde.
  Tarjetas de resumen: 4 columnas en PC, 2 en celular.
- **Inventario:** tarjetas en 3–4 columnas en PC, 1 columna en celular; los filtros por ubicación
  son tabs con scroll horizontal en celular.
- **Formularios:** 2 columnas en PC, 1 columna en celular; inputs de 48 px de alto, `type="date"`,
  `type="datetime-local"` e `inputmode` correctos para que salga el teclado adecuado; botón Guardar
  fijo abajo en celular.
- **Planificador semanal:** grilla de 7 días en PC; en celular, tabs por día (L M M J V S D) y se
  ve un día a la vez.
- **Diálogos y formularios rápidos:** modal centrado en PC, **bottom sheet** (sube desde abajo) en celular.
- **Táctil:** objetivos de toque de mínimo 44 × 44 px, nada que dependa solo de `:hover`, textos de
  mínimo 14 px (16 px en inputs para que iOS no haga zoom).
- **Imágenes:** fotos de alimentos con `object-fit: cover` y tamaño fijo, lazy loading.
- **Prueba obligatoria** al cerrar cada fase con las herramientas de desarrollador del navegador,
  en estos anchos: **360, 390, 768, 1024 y 1440 px**. Corregir cualquier desborde, texto cortado o
  botón tapado antes de seguir.

---

## 8. Estructura exacta de carpetas a crear

```
PrototipoComeATiempo/
├── angular.json
├── package.json
├── tsconfig.json
├── CLAUDE.md                         ← reglas del proyecto (ver punto 9)
├── README.md                         ← cómo instalar, correr y demostrar
├── referencia/                       ← imágenes de referencia (ya existen, no borrar)
└── src/
    ├── index.html
    ├── main.ts
    ├── styles.scss
    ├── assets/
    │   └── logo.svg
    ├── styles/
    │   ├── _variables.scss
    │   ├── _mixins.scss
    │   ├── _reset.scss
    │   ├── _typography.scss
    │   └── _utilities.scss
    └── app/
        ├── app.component.ts | .html | .scss
        ├── app.config.ts
        ├── app.routes.ts
        │
        ├── core/
        │   ├── models/
        │   │   ├── food-item.model.ts
        │   │   ├── reminder.model.ts
        │   │   ├── tip.model.ts
        │   │   ├── shopping-item.model.ts
        │   │   ├── meal-plan.model.ts
        │   │   ├── waste-record.model.ts
        │   │   ├── household-member.model.ts
        │   │   ├── user-preferences.model.ts
        │   │   ├── role.model.ts
        │   │   ├── enums.ts
        │   │   └── index.ts
        │   ├── services/
        │   │   ├── storage/
        │   │   │   ├── repository.interface.ts
        │   │   │   ├── base-local-repository.ts      ← clase abstracta genérica
        │   │   │   └── local-storage.service.ts
        │   │   ├── food.service.ts                   ← extends BaseLocalRepository
        │   │   ├── reminder.service.ts               ← extends BaseLocalRepository
        │   │   ├── shopping-list.service.ts          ← extends BaseLocalRepository
        │   │   ├── meal-plan.service.ts              ← extends BaseLocalRepository
        │   │   ├── waste.service.ts                  ← extends BaseLocalRepository
        │   │   ├── household.service.ts              ← extends BaseLocalRepository
        │   │   ├── tip.service.ts                    ← solo lectura
        │   │   ├── auth.service.ts                   ← sesión simulada
        │   │   ├── role.service.ts                   ← rol actual + can(permiso)
        │   │   ├── toast.service.ts
        │   │   ├── layout.service.ts                 ← estado del sidebar
        │   │   └── ui-preferences.service.ts         ← modo sencillo
        │   ├── auth/
        │   │   └── role-permissions.ts               ← mapa rol → permisos
        │   ├── guards/
        │   │   ├── auth.guard.ts
        │   │   ├── guest.guard.ts
        │   │   └── role.guard.ts
        │   ├── utils/
        │   │   ├── review-status.utils.ts
        │   │   ├── date.utils.ts
        │   │   └── id.utils.ts
        │   └── data/
        │       ├── mock-foods.ts
        │       ├── mock-reminders.ts
        │       ├── mock-tips.ts
        │       ├── mock-household.ts
        │       └── labels.ts                         ← textos de enums en español
        │
        ├── layout/
        │   ├── navigation.config.ts                  ← ÚNICA fuente de ítems del menú
        │   ├── main-layout/                          ← sidebar + topbar + bottom-nav + outlet
        │   ├── auth-layout/
        │   ├── sidebar/
        │   ├── topbar/
        │   │   └── components/role-switcher/         ← selector de rol (arriba)
        │   └── bottom-nav/
        │
        ├── shared/
        │   ├── components/
        │   │   ├── page-header/
        │   │   ├── empty-state/
        │   │   ├── status-badge/
        │   │   ├── safety-disclaimer/
        │   │   ├── confirm-dialog/
        │   │   ├── stat-card/
        │   │   ├── search-bar/
        │   │   ├── toast-container/
        │   │   ├── form-field-error/
        │   │   ├── icon/
        │   │   └── index.ts
        │   ├── directives/
        │   │   └── has-permission.directive.ts
        │   └── pipes/
        │       ├── relative-date.pipe.ts             ← "hoy", "mañana", "hace 2 días"
        │       └── label.pipe.ts                     ← enum → texto en español
        │
        └── features/
            ├── auth/
            │   └── pages/login/
            ├── dashboard/
            │   ├── pages/dashboard/
            │   └── components/
            │       ├── quick-actions/
            │       ├── upcoming-reviews/
            │       └── tip-of-the-day/
            ├── inventory/
            │   ├── inventory.routes.ts
            │   ├── pages/
            │   │   ├── inventory-list/
            │   │   ├── food-form/                    ← crear y editar
            │   │   └── food-detail/
            │   └── components/
            │       ├── food-card/
            │       ├── inventory-filters/
            │       └── photo-picker/
            ├── reminders/
            │   ├── pages/reminder-list/
            │   └── components/
            │       ├── reminder-item/
            │       └── reminder-section/
            ├── tips/
            │   ├── tips.routes.ts
            │   ├── pages/
            │   │   ├── tips-list/
            │   │   └── tip-detail/
            │   └── components/
            │       ├── tip-card/
            │       └── category-filter/
            ├── shopping-list/
            │   ├── pages/shopping-list/
            │   └── components/
            │       ├── shopping-item-row/
            │       └── add-item-form/
            ├── meal-planner/
            │   ├── pages/meal-planner/
            │   └── components/
            │       ├── day-column/
            │       └── meal-form/
            ├── waste-log/
            │   ├── pages/waste-log/
            │   └── components/
            │       ├── waste-form/
            │       ├── waste-history/
            │       └── waste-summary/
            ├── household/
            │   ├── pages/household/
            │   └── components/member-card/
            ├── settings/
            │   └── pages/settings/
            └── not-found/
                └── pages/not-found/
```

(Cada carpeta de componente contiene sus 3 archivos: `nombre.component.ts`, `.html` y `.scss`.)

---

## 9. Archivo `CLAUDE.md` del proyecto

Créalo en la raíz con un resumen de las secciones 1.1, 3 y 4 (reglas de contenido, límites de
líneas, herencia de layout y repositorios, convenciones de nombres) para que cualquier sesión
futura siga las mismas reglas.

---

## 10. Plan de ejecución por fases

1. **Fase 1 – Base:** crear proyecto, alias, estilos globales, modelos, enums, utils, clase base
   `BaseLocalRepository` y servicios con datos semilla (8–10 alimentos variados en distintos
   estados, recordatorios, 10+ consejos, 2 integrantes).
2. **Fase 2 – Layout y roles:** `MainLayout`, `AuthLayout`, sidebar, topbar con **selector de rol**,
   bottom-nav, `navigation.config`, rutas con lazy loading, login simulado, `RoleService`,
   permisos y guards (`auth`, `guest`, `role`). Probar el responsive en 360, 390, 768, 1024 y 1440 px (sección 7.1).
3. **Fase 3 – Shared:** todos los componentes compartidos y pipes.
4. **Fase 4 – MVP:** Dashboard, Inventario (lista, formulario, detalle), Recordatorios, Consejos.
5. **Fase 5 – Extras:** Lista de compras, Planificador, Registro de desperdicio, Familia, Ajustes.
6. **Fase 6 – Pulido y verificación:**
   - `ng build` sin errores ni warnings.
   - Crear `scripts/check-lines.mjs` (Node) que recorra `src/app` y liste cualquier archivo que
     supere los límites de la sección 3; ejecutarlo y corregir hasta que no reporte nada.
     Agregar en `package.json`: `"check:lines": "node scripts/check-lines.mjs"`.
   - Buscar en todo el proyecto las palabras "seguro", "apto", "peligroso", "vencido" en textos de
     la interfaz y confirmar que no se usan para calificar alimentos (solo se permiten dentro del
     texto del disclaimer).
   - Revisar que ningún componente de `components/` inyecte servicios.
   - Probar con los 2 roles: como Integrante no debe poder gestionar Familia ni restablecer datos,
     ni entrar por URL directa a esas acciones.
   - Comparar la pantalla de Inicio con las imágenes de `referencia/` (PC, tablet, celular y menú abierto).
   - Recorrer **todas** las pantallas en 360 px y 1440 px y confirmar que no hay scroll horizontal
     (`document.documentElement.scrollWidth <= window.innerWidth`).
   - Escribir el `README.md` con: requisitos (Node LTS), `npm install`, `npm start`, y un
     **guion de demostración** de 2 minutos: iniciar sesión → registrar "sopa de verduras" con
     fecha de preparación y recordatorio → verla en el inventario con su color → abrir
     Recordatorios → consultar un consejo de refrigeración.
7. Al final, ejecuta `npm start`, abre `http://localhost:4200` y dime qué pantallas revisar.

---

## 11. Fuera de alcance (no lo hagas en este prototipo)

- Cualquier backend: es **solo frontend**. Conexión real a Supabase, envío real de correos o notificaciones push.
- Escáner de código de barras, estadísticas avanzadas, pagos o versión prémium.
- Librerías de UI o de gráficos de terceros.

Deja comentarios `// TODO(supabase):` solo en los puntos exactos donde se conectará el backend.
