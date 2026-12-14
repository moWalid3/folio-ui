import { Routes } from '@angular/router';
import { roleGuard } from './core/guards/role';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/dashboard/dashboard').then(
        (module) => module.DashboardComponent,
      ),
  },
  {
    path: 'catalog',
    loadComponent: () =>
      import('./features/catalog/catalog').then((module) => module.CatalogComponent),
  },
  {
    path: 'catalog-admin',
    canActivate: [roleGuard],
    data: { roles: ['Librarian'] },
    loadComponent: () =>
      import('./features/catalog-admin/catalog-admin').then(
        (module) => module.CatalogAdminComponent,
      ),
  },
  {
    path: 'loans',
    canActivate: [roleGuard],
    data: { roles: ['Librarian'] },
    loadComponent: () =>
      import('./features/loans/loans').then((module) => module.LoansComponent),
  },
  {
    path: 'members',
    canActivate: [roleGuard],
    data: { roles: ['Librarian'] },
    loadComponent: () =>
      import('./features/members/members').then((module) => module.MembersComponent),
  },
  {
    path: 'my-account',
    canActivate: [roleGuard],
    data: { roles: ['Member'] },
    loadComponent: () =>
      import('./features/account/account').then((module) => module.AccountComponent),
  },
  {
    path: 'sign-in',
    loadComponent: () =>
      import('./features/auth/sign-in').then((module) => module.SignInComponent),
  },
  { path: '**', redirectTo: '' },
];
