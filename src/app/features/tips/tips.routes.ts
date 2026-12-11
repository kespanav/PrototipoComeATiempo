import { Routes } from '@angular/router';

export const TIPS_ROUTES: Routes = [
  {
    path: '',
    title: 'Guía de conservación',
    loadComponent: () => import('./pages/tips-list/tips-list.component').then((m) => m.TipsListComponent),
  },
  {
    path: ':id',
    title: 'Consejo',
    loadComponent: () => import('./pages/tip-detail/tip-detail.component').then((m) => m.TipDetailComponent),
  },
];
