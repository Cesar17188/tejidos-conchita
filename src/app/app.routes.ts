import { Routes } from '@angular/router';
import { adminGuard, authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/storefront/storefront-page.component').then(
        (m) => m.StorefrontPageComponent,
      ),
    title: 'Tejidos Conchita — Tienda de Tejido Artesanal & Prendas a Medida',
  },
  {
    path: 'acceso',
    loadComponent: () =>
      import('./features/auth/auth-page.component').then((m) => m.AuthPageComponent),
    title: 'Acceso & Registro — Tejidos Conchita',
  },
  {
    path: 'perfil',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/profile/profile-page.component').then((m) => m.ProfilePageComponent),
    title: 'Mi Perfil y Seguimiento — Tejidos Conchita',
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./features/admin/admin-dashboard-page.component').then(
        (m) => m.AdminDashboardPageComponent,
      ),
    title: 'Dashboard Administradora — Tejidos Conchita',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
