import { Routes } from '@angular/router';
import { rolesWith } from '@core/auth/role-permissions';
import { roleGuard } from '@core/guards/role.guard';

export const HOUSEHOLD_ROUTES: Routes = [
  {
    path: '',
    title: 'Familia',
    loadComponent: () => import('./pages/household/household.component').then((m) => m.HouseholdComponent),
  },
  {
    path: 'nuevo',
    title: 'Agregar integrante',
    canActivate: [roleGuard],
    data: { roles: rolesWith('family:manage') },
    loadComponent: () => import('./pages/member-form/member-form.component').then((m) => m.MemberFormComponent),
  },
];
