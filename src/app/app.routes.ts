import { Routes } from '@angular/router';
import { adminGuard } from './auth/guards/admin.guard';
import { authGuard } from './auth/guards/auth.guard';
import { guestGuard } from './auth/guards/guest.guard';
import { superadminGuard } from './auth/guards/superadmin.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./auth/containers/login/login.container').then((m) => m.LoginContainer),
  },
  {
    path: 'change-password',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./auth/containers/change-password/change-password.container').then(
        (m) => m.ChangePasswordContainer,
      ),
  },
  {
    path: '',
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'proyectos' },
      // Side nav placeholder areas (`shell/data-access/nav-items.ts`): none of these
      // features exist yet, so every entry lands on the generic "Próximamente" page.
      {
        path: 'proyectos',
        data: { title: 'Proyectos' },
        loadComponent: () =>
          import('./shell/containers/coming-soon/coming-soon.container').then(
            (m) => m.ComingSoonContainer,
          ),
      },
      {
        path: 'revistas',
        data: { title: 'Revistas' },
        loadComponent: () =>
          import('./shell/containers/coming-soon/coming-soon.container').then(
            (m) => m.ComingSoonContainer,
          ),
      },
      {
        path: 'busqueda',
        data: { title: 'Búsqueda' },
        loadComponent: () =>
          import('./shell/containers/coming-soon/coming-soon.container').then(
            (m) => m.ComingSoonContainer,
          ),
      },
      {
        path: 'administracion',
        data: { title: 'Administración' },
        loadComponent: () =>
          import('./shell/containers/coming-soon/coming-soon.container').then(
            (m) => m.ComingSoonContainer,
          ),
      },
      {
        path: 'admin/users',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./admin/users/containers/users-list/users-list.container').then(
            (m) => m.UsersListContainer,
          ),
      },
      {
        path: 'admin/audit',
        canActivate: [superadminGuard],
        loadComponent: () =>
          import('./admin/audit/containers/audit-log/audit-log.container').then(
            (m) => m.AuditLogContainer,
          ),
      },
    ],
  },
  { path: '**', redirectTo: 'proyectos' },
];
