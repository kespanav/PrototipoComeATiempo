import { Routes } from '@angular/router';

/** Pages about the food of the household. The administrator of the application does not use them. */
export const HOUSEHOLD_AREA_ROUTES: Routes = [
  {
    path: 'inicio',
    title: 'Inicio',
    loadComponent: () => import('./dashboard/pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
  },
  { path: 'inventario', loadChildren: () => import('./inventory/inventory.routes').then((m) => m.INVENTORY_ROUTES) },
  {
    path: 'recordatorios',
    title: 'Recordatorios',
    loadComponent: () => import('./reminders/pages/reminder-list/reminder-list.component').then((m) => m.ReminderListComponent),
  },
  { path: 'consejos', loadChildren: () => import('./tips/tips.routes').then((m) => m.TIPS_ROUTES) },
  { path: 'recetas', loadChildren: () => import('./recipes/recipes.routes').then((m) => m.RECIPES_ROUTES) },
  {
    path: 'compras',
    title: 'Lista de compras',
    loadComponent: () => import('./shopping-list/pages/shopping-list/shopping-list.component').then((m) => m.ShoppingListComponent),
  },
  {
    path: 'planificador',
    title: 'Planificador',
    loadComponent: () => import('./meal-planner/pages/meal-planner/meal-planner.component').then((m) => m.MealPlannerComponent),
  },
  {
    path: 'desperdicio',
    title: 'Desperdicio',
    loadComponent: () => import('./waste-log/pages/waste-log/waste-log.component').then((m) => m.WasteLogComponent),
  },
  {
    path: 'juego',
    title: 'Juego saludable',
    loadComponent: () => import('./game/pages/game/game.component').then((m) => m.GameComponent),
  },
  { path: 'familia', loadChildren: () => import('./household/household.routes').then((m) => m.HOUSEHOLD_ROUTES) },
];
