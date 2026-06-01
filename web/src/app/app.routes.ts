import { Routes } from '@angular/router';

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
  {
    path: 'about',
    loadComponent: () => import('./features/about/about.component').then((m) => m.AboutComponent),
  },
  {
    path: 'services',
    loadComponent: () => import('./features/services/services.component').then((m) => m.ServicesComponent),
  },
  {
    path: 'sectors',
    loadComponent: () => import('./features/sectors/sectors.component').then((m) => m.SectorsComponent),
  },
  {
    path: 'consultancy',
    loadComponent: () => import('./features/consultancy/consultancy.component').then((m) => m.ConsultancyComponent),
  },
  {
    path: 'partner',
    loadComponent: () => import('./features/partner/partner.component').then((m) => m.PartnerComponent),
  },
  {
    path: 'presence',
    loadComponent: () => import('./features/presence/presence.component').then((m) => m.PresenceComponent),
  },
  {
    path: 'faq',
    loadComponent: () => import('./features/faq/faq.component').then((m) => m.FaqComponent),
  },
  {
    path: 'our-people',
    loadComponent: () => import('./features/our-people/our-people.component').then((m) => m.OurPeopleComponent),
  },
  {
    path: 'visitor-map',
    loadComponent: () => import('./features/visitor-map/visitor-map.component').then((m) => m.VisitorMapComponent),
  },
  {
    path: 'contact',
    loadComponent: () => import('./features/contact/contact.component').then((m) => m.ContactComponent),
  },
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.routes').then((m) => m.adminRoutes),
  },
  { path: '**', redirectTo: '' },
];
