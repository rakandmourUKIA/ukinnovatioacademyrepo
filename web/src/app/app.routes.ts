import { Routes } from '@angular/router';
import { customerAuthGuard } from './core/customer-auth/customer-auth.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'courses',
    pathMatch: 'full',
    loadComponent: () => import('./features/courses/courses.component').then((m) => m.CoursesComponent),
  },
  {
    path: 'courses/:slug',
    loadComponent: () => import('./features/course-detail/course-detail.component').then((m) => m.CourseDetailComponent),
  },
  {
    path: 'certificates',
    loadComponent: () => import('./features/certificates/certificates.component').then((m) => m.CertificatesComponent),
  },
  // ───── Migrated to block-based ContentPages (Phase 4) ─────
  // URLs stay the same; rendering is now driven by the ContentPage with the
  // matching slug. Admin edits them via /admin/content-pages.
  {
    path: 'about',
    loadComponent: () => import('./features/content-page/content-page.component').then((m) => m.ContentPageComponent),
    data: { fixedSlug: 'about' },
  },
  {
    path: 'services',
    loadComponent: () => import('./features/content-page/content-page.component').then((m) => m.ContentPageComponent),
    data: { fixedSlug: 'services' },
  },
  {
    path: 'sectors',
    loadComponent: () => import('./features/sectors/sectors.component').then((m) => m.SectorsComponent),
  },
  {
    path: 'consultancy',
    loadComponent: () => import('./features/content-page/content-page.component').then((m) => m.ContentPageComponent),
    data: { fixedSlug: 'consultancy' },
  },
  {
    path: 'partner',
    loadComponent: () => import('./features/content-page/content-page.component').then((m) => m.ContentPageComponent),
    data: { fixedSlug: 'partner' },
  },
  {
    path: 'presence',
    loadComponent: () => import('./features/presence/presence.component').then((m) => m.PresenceComponent),
  },
  {
    path: 'faq',
    loadComponent: () => import('./features/content-page/content-page.component').then((m) => m.ContentPageComponent),
    data: { fixedSlug: 'faq' },
  },
  {
    path: 'our-people',
    loadComponent: () => import('./features/content-page/content-page.component').then((m) => m.ContentPageComponent),
    data: { fixedSlug: 'our-people' },
  },
  {
    path: 'visitor-map',
    loadComponent: () => import('./features/visitor-map/visitor-map.component').then((m) => m.VisitorMapComponent),
  },
  {
    path: 'contact',
    loadComponent: () => import('./features/content-page/content-page.component').then((m) => m.ContentPageComponent),
    data: { fixedSlug: 'contact' },
  },
  {
    path: 'sitemap',
    loadComponent: () => import('./features/sitemap/sitemap.component').then((m) => m.SitemapComponent),
  },
  {
    path: 'p/:slug',
    loadComponent: () => import('./features/content-page/content-page.component').then((m) => m.ContentPageComponent),
  },

  // ───── Customer accounts ─────
  {
    path: 'signup',
    loadComponent: () => import('./features/account/signup.component').then((m) => m.SignupComponent),
  },
  {
    path: 'login',
    loadComponent: () => import('./features/account/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'forgot-password',
    loadComponent: () => import('./features/account/forgot-password.component').then((m) => m.ForgotPasswordComponent),
  },
  {
    path: 'dashboard',
    canActivate: [customerAuthGuard],
    loadComponent: () => import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
  },

  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.routes').then((m) => m.adminRoutes),
  },
  { path: '**', redirectTo: '' },
];
