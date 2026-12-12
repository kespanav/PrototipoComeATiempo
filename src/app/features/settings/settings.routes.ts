import { Routes } from '@angular/router';
import { rolesWith } from '@core/auth/role-permissions';
import { roleGuard } from '@core/guards/role.guard';

export const SETTINGS_ROUTES: Routes = [
  {
    path: '',
    title: 'Ajustes',
    loadComponent: () => import('./pages/settings/settings.component').then((m) => m.SettingsComponent),
  },
  {
    path: 'contrasena',
    title: 'Cambiar contraseña',
    loadComponent: () => import('./pages/change-password/change-password.component').then((m) => m.ChangePasswordComponent),
  },
  {
    path: 'restablecer',
    title: 'Restablecer datos',
    canActivate: [roleGuard],
    data: { roles: rolesWith('settings:reset') },
    loadComponent: () => import('./pages/reset-data/reset-data.component').then((m) => m.ResetDataComponent),
  },
];
