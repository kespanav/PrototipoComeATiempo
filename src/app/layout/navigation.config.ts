import { roleHasPermission } from '@core/auth/role-permissions';
import { Permission, Role } from '@core/models';

export type NavSection = 'administracion' | 'principal' | 'organizacion' | 'hogar' | 'cuenta';
export type NavBadge = 'reminders';

export interface NavItem {
  label: string;
  icon: string;
  route: string;
  section: NavSection;
  /** Who sees the item; it is hidden for the rest. */
  permission: Permission;
  /** Who also sees it in the bottom navigation. */
  bottomNav?: Permission;
  /** Shorter label for the bottom navigation. */
  bottomLabel?: string;
  /** Central highlighted button of the bottom navigation. */
  highlight?: boolean;
  badge?: NavBadge;
  /** Roles that can open it but only to read (shown with an eye icon). */
  readOnlyFor?: Role[];
}

export const NAV_SECTIONS: readonly { id: NavSection; label: string | null }[] = [
  { id: 'administracion', label: 'Administración' },
  { id: 'principal', label: null },
  { id: 'organizacion', label: 'Organización' },
  { id: 'hogar', label: 'Hogar' },
  { id: 'cuenta', label: 'Cuenta' },
];

/** Single source of navigation items for the sidebar and the bottom navigation. */
export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Usuarios', icon: 'manage_accounts', route: '/usuarios', section: 'administracion', permission: 'users:manage', bottomNav: 'users:manage' },
  { label: 'Accesos', icon: 'history', route: '/accesos', section: 'administracion', permission: 'users:manage', bottomNav: 'users:manage' },
  { label: 'Inicio', icon: 'home', route: '/inicio', section: 'principal', permission: 'household:use', bottomNav: 'household:use' },
  {
    label: 'Inventario', icon: 'deployed_code', route: '/inventario', section: 'principal',
    permission: 'household:use', bottomNav: 'household:use',
  },
  {
    label: 'Agregar alimento', icon: 'add', route: '/inventario/nuevo', section: 'principal',
    permission: 'food:create', bottomNav: 'food:create', bottomLabel: 'Agregar', highlight: true,
  },
  {
    label: 'Recordatorios', icon: 'notifications', route: '/recordatorios', section: 'principal',
    permission: 'household:use', bottomNav: 'household:use', bottomLabel: 'Avisos', badge: 'reminders',
  },
  {
    label: 'Guía de conservación', icon: 'menu_book', route: '/consejos', section: 'principal',
    permission: 'household:use', bottomNav: 'household:use', bottomLabel: 'Consejos',
  },
  { label: 'Recetas', icon: 'restaurant_menu', route: '/recetas', section: 'organizacion', permission: 'organization:use' },
  { label: 'Lista de compras', icon: 'shopping_cart', route: '/compras', section: 'organizacion', permission: 'organization:use' },
  { label: 'Planificador', icon: 'calendar_month', route: '/planificador', section: 'organizacion', permission: 'organization:use' },
  { label: 'Juego saludable', icon: 'sports_esports', route: '/juego', section: 'organizacion', permission: 'organization:use' },
  { label: 'Desperdicio', icon: 'delete', route: '/desperdicio', section: 'organizacion', permission: 'organization:use' },
  { label: 'Familia', icon: 'group', route: '/familia', section: 'hogar', permission: 'family:view', readOnlyFor: ['integrante'] },
  { label: 'Ajustes', icon: 'settings', route: '/ajustes', section: 'cuenta', permission: 'settings:personal', bottomNav: 'users:manage' },
];

/** Route of the item that best matches the URL (longest prefix), so only one item is active. */
export function activeNavRoute(url: string): string | null {
  const path = url.split(/[?#]/)[0];
  const matches = NAV_ITEMS.filter((item) => path === item.route || path.startsWith(item.route + '/'));
  return matches.sort((a, b) => b.route.length - a.route.length)[0]?.route ?? null;
}

/** Sections with the items the role can see; empty sections are left out. */
export function navSectionsFor(role: Role): { id: NavSection; label: string | null; items: NavItem[] }[] {
  return NAV_SECTIONS.map((section) => ({
    ...section,
    items: NAV_ITEMS.filter((item) => item.section === section.id && roleHasPermission(role, item.permission)),
  })).filter(({ items }) => items.length > 0);
}

export function bottomNavFor(role: Role): NavItem[] {
  return NAV_ITEMS.filter(({ bottomNav }) => bottomNav && roleHasPermission(role, bottomNav));
}
