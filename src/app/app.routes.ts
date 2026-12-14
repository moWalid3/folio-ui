import { Routes } from '@angular/router';
import { roleGuard } from './core/auth/role.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then(
        (module) => module.DashboardComponent,
      ),
  },
  {
    path: 'catalog',
    loadComponent: () =>
      import('./features/catalog/catalog.component').then((module) => module.CatalogComponent),
  },
  {
    path: 'catalog-admin',
    canActivate: [roleGuard],
    data: { roles: ['Librarian'] },
    loadComponent: () =>
      import('./features/catalog-admin/catalog-admin.component').then(
        (module) => module.CatalogAdminComponent,
      ),
  },
  {
    path: 'loans',
    canActivate: [roleGuard],
    data: { roles: ['Librarian'] },
    loadComponent: () =>
      import('./features/loans/loans.component').then((module) => module.LoansComponent),
  },
  {
    path: 'members',
    canActivate: [roleGuard],
    data: { roles: ['Librarian'] },
    loadComponent: () =>
      import('./features/members/members.component').then((module) => module.MembersComponent),
  },
  {
    path: 'my-account',
    canActivate: [roleGuard],
    data: { roles: ['Member'] },
    loadComponent: () =>
      import('./features/account/account.component').then((module) => module.AccountComponent),
  },
  {
    path: 'sign-in',
    loadComponent: () =>
      import('./features/auth/sign-in.component').then((module) => module.SignInComponent),
  },
  { path: '**', redirectTo: '' },
];
