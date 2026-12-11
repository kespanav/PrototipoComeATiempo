import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';
import { guestGuard } from '@core/guards/guest.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('@layout/auth-layout/auth-layout.component').then((m) => m.AuthLayoutComponent),
    children: [
      {
        path: '',
        title: 'Iniciar sesión',
        loadComponent: () => import('@features/auth/pages/login/login.component').then((m) => m.LoginComponent),
      },
    ],
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('@layout/main-layout/main-layout.component').then((m) => m.MainLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'inicio' },
      {
        path: 'inicio',
        title: 'Inicio',
        loadComponent: () => import('@features/dashboard/pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      { path: 'inventario', loadChildren: () => import('@features/inventory/inventory.routes').then((m) => m.INVENTORY_ROUTES) },
      {
        path: 'recordatorios',
        title: 'Recordatorios',
        loadComponent: () => import('@features/reminders/pages/reminder-list/reminder-list.component').then((m) => m.ReminderListComponent),
      },
      { path: 'consejos', loadChildren: () => import('@features/tips/tips.routes').then((m) => m.TIPS_ROUTES) },
      {
        path: 'compras',
        title: 'Lista de compras',
        loadComponent: () => import('@features/shopping-list/pages/shopping-list/shopping-list.component').then((m) => m.ShoppingListComponent),
      },
      {
        path: 'planificador',
        title: 'Planificador',
        loadComponent: () => import('@features/meal-planner/pages/meal-planner/meal-planner.component').then((m) => m.MealPlannerComponent),
      },
      {
        path: 'desperdicio',
        title: 'Desperdicio',
        loadComponent: () => import('@features/waste-log/pages/waste-log/waste-log.component').then((m) => m.WasteLogComponent),
      },
      { path: 'familia', loadChildren: () => import('@features/household/household.routes').then((m) => m.HOUSEHOLD_ROUTES) },
      { path: 'ajustes', loadChildren: () => import('@features/settings/settings.routes').then((m) => m.SETTINGS_ROUTES) },
      {
        path: '**',
        title: 'Página no encontrada',
        loadComponent: () => import('@features/not-found/pages/not-found/not-found.component').then((m) => m.NotFoundComponent),
      },
    ],
  },
];
