import { Routes } from '@angular/router';

export const INVENTORY_ROUTES: Routes = [
  {
    path: '',
    title: 'Inventario',
    loadComponent: () => import('./pages/inventory-list/inventory-list.component').then((m) => m.InventoryListComponent),
  },
  {
    path: 'preparadas',
    title: 'Comidas preparadas',
    data: { tipo: 'preparadas' },
    loadComponent: () => import('./pages/inventory-list/inventory-list.component').then((m) => m.InventoryListComponent),
  },
  {
    path: 'nuevo',
    title: 'Agregar alimento',
    loadComponent: () => import('./pages/food-form/food-form.component').then((m) => m.FoodFormComponent),
  },
  {
    path: ':id',
    title: 'Detalle del alimento',
    loadComponent: () => import('./pages/food-detail/food-detail.component').then((m) => m.FoodDetailComponent),
  },
  {
    path: ':id/editar',
    title: 'Editar alimento',
    loadComponent: () => import('./pages/food-form/food-form.component').then((m) => m.FoodFormComponent),
  },
];
