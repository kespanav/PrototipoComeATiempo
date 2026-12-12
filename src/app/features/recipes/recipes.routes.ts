import { Routes } from '@angular/router';

export const RECIPES_ROUTES: Routes = [
  {
    path: '',
    title: 'Recetas',
    loadComponent: () => import('./pages/recipe-list/recipe-list.component').then((m) => m.RecipeListComponent),
  },
  {
    path: 'mi-salud',
    title: 'Mi salud',
    loadComponent: () => import('./pages/health-profile/health-profile.component').then((m) => m.HealthProfileComponent),
  },
  {
    path: ':id',
    title: 'Receta',
    loadComponent: () => import('./pages/recipe-detail/recipe-detail.component').then((m) => m.RecipeDetailComponent),
  },
];
