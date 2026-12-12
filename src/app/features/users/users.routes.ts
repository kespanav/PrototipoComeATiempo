import { Routes } from '@angular/router';

/** Only for the administrator of the application (the guard is in app.routes.ts). */
export const USERS_ROUTES: Routes = [
  {
    path: 'usuarios',
    title: 'Usuarios',
    loadComponent: () => import('./pages/user-list/user-list.component').then((m) => m.UserListComponent),
  },
  {
    path: 'usuarios/nuevo',
    title: 'Crear usuario',
    loadComponent: () => import('./pages/user-form/user-form.component').then((m) => m.UserFormComponent),
  },
  {
    path: 'usuarios/:id/editar',
    title: 'Editar usuario',
    loadComponent: () => import('./pages/user-form/user-form.component').then((m) => m.UserFormComponent),
  },
  {
    path: 'accesos',
    title: 'Accesos',
    loadComponent: () => import('./pages/access-log/access-log.component').then((m) => m.AccessLogComponent),
  },
];
