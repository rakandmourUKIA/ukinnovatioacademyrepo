import { Routes } from '@angular/router';
import { authGuard, anonGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [anonGuard],
    loadComponent: () => import('./pages/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/shell.component').then((m) => m.ShellComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', loadComponent: () => import('./pages/dashboard.component').then((m) => m.DashboardComponent) },
      { path: 'courses', loadComponent: () => import('./pages/crud-page.component').then((m) => m.CrudPageComponent), data: { entity: 'courses' } },
      { path: 'categories', loadComponent: () => import('./pages/crud-page.component').then((m) => m.CrudPageComponent), data: { entity: 'categories' } },
      { path: 'modules', loadComponent: () => import('./pages/crud-page.component').then((m) => m.CrudPageComponent), data: { entity: 'modules' } },
      { path: 'posts', loadComponent: () => import('./pages/crud-page.component').then((m) => m.CrudPageComponent), data: { entity: 'posts' } },
      { path: 'faqs', loadComponent: () => import('./pages/crud-page.component').then((m) => m.CrudPageComponent), data: { entity: 'faqs' } },
      { path: 'plans', loadComponent: () => import('./pages/crud-page.component').then((m) => m.CrudPageComponent), data: { entity: 'plans' } },
      { path: 'content/:key', loadComponent: () => import('./pages/content.component').then((m) => m.ContentComponent) },
      { path: 'content', loadComponent: () => import('./pages/content-list.component').then((m) => m.ContentListComponent) },
      { path: 'submissions', loadComponent: () => import('./pages/submissions.component').then((m) => m.SubmissionsComponent) },
    ],
  },
  { path: '**', redirectTo: '' },
];
