import { Routes } from '@angular/router';
import { adminAuthGuard, adminAnonGuard } from './auth.guard';
import { unsavedChangesGuard } from './shared/unsaved-changes.guard';

export const adminRoutes: Routes = [
  {
    path: 'login',
    canActivate: [adminAnonGuard],
    loadComponent: () => import('./login/login.component').then((m) => m.AdminLoginComponent),
  },
  {
    path: '',
    canActivate: [adminAuthGuard],
    loadComponent: () => import('./shell/admin-shell.component').then((m) => m.AdminShellComponent),
    children: [
      {
        path: '',
        loadComponent: () => import('./dashboard/dashboard.component').then((m) => m.AdminDashboardComponent),
      },
      {
        path: 'categories',
        loadComponent: () => import('./categories/categories-admin.component').then((m) => m.CategoriesAdminComponent),
      },
      {
        path: 'courses',
        loadComponent: () => import('./courses/courses-admin.component').then((m) => m.CoursesAdminComponent),
      },
      {
        path: 'people',
        loadComponent: () => import('./people/people-admin.component').then((m) => m.PeopleAdminComponent),
      },
      {
        path: 'course-enquiries',
        loadComponent: () => import('./course-enquiries/course-enquiries-admin.component').then((m) => m.CourseEnquiriesAdminComponent),
      },
      {
        path: 'enrollments',
        loadComponent: () => import('./enrollments/enrollments-admin.component').then((m) => m.EnrollmentsAdminComponent),
      },
      {
        path: 'pages',
        loadComponent: () => import('./pages/pages-list.component').then((m) => m.PagesListComponent),
      },
      {
        path: 'pages/:key',
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () => import('./pages/page-edit.component').then((m) => m.PageEditComponent),
      },
      {
        path: 'content-pages',
        loadComponent: () => import('./content-pages/content-pages-list.component').then((m) => m.ContentPagesListComponent),
      },
      {
        path: 'content-pages/:id',
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () => import('./content-pages/content-page-edit.component').then((m) => m.ContentPageEditComponent),
      },
      {
        path: 'navigation',
        loadComponent: () => import('./navigation/navigation-admin.component').then((m) => m.NavigationAdminComponent),
      },
      {
        path: 'ticker',
        loadComponent: () => import('./ticker/ticker-admin.component').then((m) => m.TickerAdminComponent),
      },
      {
        path: 'submissions',
        loadComponent: () => import('./submissions/submissions-admin.component').then((m) => m.SubmissionsAdminComponent),
      },
      {
        path: 'help',
        loadComponent: () => import('./help/help.component').then((m) => m.AdminHelpComponent),
      },
    ],
  },
];
