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
| Login simulado (sin contraseña) | `/login` |
| Inicio / resumen | `/inicio` |
| Inventario, detalle, agregar y editar | `/inventario`, `/inventario/:id`, `/inventario/nuevo`, `/inventario/:id/editar` |
| Recordatorios | `/recordatorios` |
| Guía de conservación | `/consejos`, `/consejos/:id` |
| Lista de compras | `/compras` |
| Planificador de comidas | `/planificador` |
| Registro de desperdicio | `/desperdicio` |
| Familia (gestión solo Administrador) | `/familia`, `/familia/nuevo` |
| Ajustes (modo sencillo, nombre visible, restablecer) | `/ajustes`, `/ajustes/restablecer` |

**Roles:** arriba, en la barra superior, el selector **"Ver como: Administrador | Integrante"**
cambia el rol al instante. Como Integrante no se puede gestionar la familia ni restablecer datos
(ni entrando por URL), y solo se pueden eliminar los alimentos propios.

## Guion de demostración (2 minutos)

1. **Iniciar sesión** en `/login` con los datos que vienen escritos y pulsar **Entrar**.
   Aparece el aviso simulado *"Es momento de revisar…"*.
2. **Registrar "Sopa de verduras"**: botón verde **+** (celular) o **Agregar alimento**.
   Elegir *Preparación* como tipo de fecha, dejar **Refrigerador**, elegir la fecha de revisión y
   mantener marcado **"Crear recordatorio de revisión"**. Guardar.
3. **Verla en el Inventario** con su color de estado (*Nuevo*, azul). Probar las pestañas
   Refrigerador / Congelador / Despensa y la búsqueda.
4. **Abrir Recordatorios**: secciones *Atrasados*, *Hoy*, *Próximos* y *Completados*; marcar uno
   como **Revisado** o **+1 día**.
5. **Consultar un consejo de refrigeración** en **Consejos → Refrigeración** y abrir su fuente oficial.
6. (Extra) Cambiar a **Integrante** en la barra superior y ver cómo cambian el usuario y los permisos.

## Arquitectura (resumen)

- Angular 21 standalone, **signals**, zoneless, `OnPush`, control flow `@if/@for`, Reactive Forms tipados.
- `MainLayoutComponent` (sidebar + topbar + bottom-nav) envuelve todas las rutas internas (lazy loading).
- Capa de datos: `BaseLocalRepository<T>` (abstracta, genérica) implementa `Repository<T>`;
  `FoodService`, `ReminderService`, `ShoppingListService`, `MealPlanService`, `WasteService` y
  `HouseholdService` la extienden. Lista para cambiar a Supabase (`// TODO(supabase):`).
- SCSS propio con variables CSS; sin Bootstrap, Tailwind ni Angular Material.

Las reglas completas del proyecto están en [`CLAUDE.md`](CLAUDE.md).
