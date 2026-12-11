import { NavItem } from './nav-item.model';

/**
 * Side nav placeholder entries for the future top-level areas of PIERCE. None of their
 * routes exist yet (`app.routes.ts` points every one of them at `ComingSoonContainer`);
 * they'll be replaced by real feature routes as each area is built.
 */
export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Proyectos', path: '/proyectos', icon: 'folder' },
  { label: 'Revistas', path: '/revistas', icon: 'menu_book' },
  { label: 'Búsqueda', path: '/busqueda', icon: 'search' },
  { label: 'Administración', path: '/administracion', icon: 'admin_panel_settings' },
];
