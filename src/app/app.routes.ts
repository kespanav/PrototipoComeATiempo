import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { rolesWith } from '@core/auth/role-permissions';
import { authGuard } from '@core/guards/auth.guard';
import { guestGuard } from '@core/guards/guest.guard';
import { roleGuard } from '@core/guards/role.guard';
import { RoleService } from '@core/services/role.service';
import { HOUSEHOLD_AREA_ROUTES } from '@features/household-area.routes';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('@layout/auth-layout/auth-layout.component').then((m) => m.AuthLayoutComponent),
    title: 'Iniciar sesión',
    children: [
      { path: '', loadComponent: () => import('@features/auth/pages/login/login.component').then((m) => m.LoginComponent) },
    ],
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('@layout/main-layout/main-layout.component').then((m) => m.MainLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: () => inject(RoleService).home() },
      { path: '', canActivateChild: [roleGuard], data: { roles: rolesWith('household:use') }, children: HOUSEHOLD_AREA_ROUTES },
      {
        path: '',
        canActivateChild: [roleGuard],
        data: { roles: rolesWith('users:manage') },
        loadChildren: () => import('@features/users/users.routes').then((m) => m.USERS_ROUTES),
      },
      { path: 'ajustes', loadChildren: () => import('@features/settings/settings.routes').then((m) => m.SETTINGS_ROUTES) },
      {
        path: '**',
        title: 'Página no encontrada',
        loadComponent: () => import('@features/not-found/pages/not-found/not-found.component').then((m) => m.NotFoundComponent),
      },
    ],
  },
];
