# COME A TIEMPO — Prototipo web

> *Tus alimentos bajo control, tu familia protegida.*

Prototipo **solo frontend** de una aplicación web responsiva (celular, tablet y PC) para registrar
los alimentos de casa, programar recordatorios para **revisarlos** y consultar una guía educativa
de conservación basada en la OMS, la FAO y FoodKeeper.

> La app no certifica que un alimento sea seguro: ayuda a organizarse y a recordar revisarlo.

## Requisitos

- **Node.js LTS** (20.19+, 22.12+ o 24+) y npm.
- Angular CLI 21 (se instala con el proyecto; no hace falta instalarlo global).

## Instalar y ejecutar

```bash
npm install
npm start          # http://localhost:4200
```

Otros comandos:

```bash
npm run build        # compilación de producción (sin errores ni warnings)
npm run check:lines  # verifica los límites de líneas por archivo
npm test             # pruebas unitarias (Vitest)
```

Los datos se guardan en `localStorage` del navegador. Para volver a los datos de ejemplo:
**Ajustes → Restablecer datos de demostración** (solo como Administrador).

## Qué incluye

| Pantalla | Ruta |
|---|---|
| Iniciar sesión con usuario y contraseña (con accesos rápidos de demostración) | `/login` |
| Usuarios: crear, editar, contraseña, bloquear, cerrar sesión, eliminar (Administrador) | `/usuarios`, `/usuarios/nuevo`, `/usuarios/:id/editar` |
| Accesos: hora de entrada y salida de cada persona (Administrador) | `/accesos` |
| Inicio / resumen | `/inicio` |
| Inventario (productos comprados y comidas preparadas), detalle, agregar y editar | `/inventario`, `/inventario/preparadas`, `/inventario/:id`, `/inventario/nuevo`, `/inventario/:id/editar` |
| Recordatorios | `/recordatorios` |
| Guía de conservación | `/consejos`, `/consejos/:id` |
| Recetas según inventario, pasos y "Marcar como preparada" (descuenta los productos y guarda lo que sobró en comidas preparadas) | `/recetas`, `/recetas/:id` |
| Mi salud (condiciones para ajustar las recetas) | `/recetas/mi-salud` |
| Lista de compras (lo comprado pasa al inventario) | `/compras` |
| Planificador de comidas | `/planificador` |
| Registro de desperdicio | `/desperdicio` |
| Familia (gestión solo Responsable del hogar) | `/familia`, `/familia/nuevo` |
| Ajustes (modo sencillo, apariencia, contraseña, restablecer) | `/ajustes`, `/ajustes/contrasena`, `/ajustes/restablecer` |

**Roles:** dependen de la cuenta con la que se entra.

| Rol | Qué hace |
|---|---|
| Administrador | Controla la aplicación: cuentas, contraseñas, accesos y bloqueos. No ve los alimentos. |
| Responsable del hogar | Usa todo lo del hogar, gestiona la familia y puede eliminar cualquier alimento. |
| Integrante | Usa todo lo del hogar y solo elimina los alimentos que registró. |

Las cuentas, las sesiones y los datos viven en cada navegador: es una demostración, no seguridad real.
Las cuentas de ejemplo y su contraseña están en `src/app/core/data/mock-accounts.ts`.

## Guion de demostración (2 minutos)

1. **Iniciar sesión** en `/login` con el acceso rápido **Responsable del hogar**.
   Aparece el aviso simulado *"Es momento de revisar…"*.
2. **Registrar "Sopa de verduras"**: botón verde **+** (celular) o **Agregar alimento**.
   Elegir **Comidas preparadas**, dejar **Refrigerador**, elegir la fecha de revisión y
   mantener marcado **"Crear recordatorio de revisión"**. Guardar.
3. **Verla en Inventario → Comidas preparadas** con su color de estado (*Nuevo*, azul). Probar las pestañas
   Refrigerador / Congelador / Despensa y la búsqueda.
4. **Abrir Recordatorios**: secciones *Atrasados*, *Hoy*, *Próximos* y *Completados*; marcar uno
   como **Revisado** o **+1 día**.
5. **Consultar un consejo de refrigeración** en **Consejos → Refrigeración** y abrir su fuente oficial.
6. **Administración en dos pestañas**: entrar como **Integrante** en una y como **Administrador** en
   otra. En **Usuarios**, pulsar **Cerrar sesión** o **Bloquear** en Luis: su pestaña sale al instante.
   En **Accesos** queda la hora de entrada y de salida.

## Arquitectura (resumen)

- Angular 21 standalone, **signals**, zoneless, `OnPush`, control flow `@if/@for`, Reactive Forms tipados.
- `MainLayoutComponent` (sidebar + topbar + bottom-nav) envuelve todas las rutas internas (lazy loading).
- Capa de datos: `BaseLocalRepository<T>` (abstracta, genérica) implementa `Repository<T>`;
  `FoodService`, `ReminderService`, `ShoppingListService`, `MealPlanService`, `WasteService` y
  `HouseholdService` la extienden. Lista para cambiar a Supabase (`// TODO(supabase):`).
- SCSS propio con variables CSS; sin Bootstrap, Tailwind ni Angular Material.

Las reglas completas del proyecto están en [`CLAUDE.md`](CLAUDE.md).
