import { Routes } from '@angular/router';

// Side nav placeholder areas (`shell/data-access/nav-items.ts`): none of these features
// exist yet, so every entry lands on the generic "Próximamente" page. The auth feature
// (pierce-foundation W2) adds `/login`, `/change-password`, route guards, and the
// `/admin/users` + `/admin/audit` routes on top of this.
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'proyectos' },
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
  { path: '**', redirectTo: 'proyectos' },
];
