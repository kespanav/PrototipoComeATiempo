import { Role } from '@core/models';

export type NavSection = 'principal' | 'organizacion' | 'hogar';
export type NavBadge = 'reminders';

export interface NavItem {
  label: string;
  icon: string;
  route: string;
  section: NavSection;
  showInBottomNav?: boolean;
  /** Shorter label for the bottom navigation. */
  bottomLabel?: string;
  /** Central highlighted button of the bottom navigation. */
  highlight?: boolean;
  badge?: NavBadge;
  /** Roles allowed to open the item (all when omitted); others see it locked. */
  roles?: Role[];
  /** Roles that can open it but only to read (shown with an eye icon). */
  readOnlyFor?: Role[];
}

export const NAV_SECTIONS: readonly { id: NavSection; label: string | null }[] = [
  { id: 'principal', label: null },
  { id: 'organizacion', label: 'Organización' },
  { id: 'hogar', label: 'Hogar' },
];

/** Single source of navigation items for the sidebar and the bottom navigation. */
export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Inicio', icon: 'home', route: '/inicio', section: 'principal', showInBottomNav: true },
  { label: 'Inventario', icon: 'deployed_code', route: '/inventario', section: 'principal', showInBottomNav: true },
  {
    label: 'Agregar alimento', icon: 'add', route: '/inventario/nuevo', section: 'principal',
    showInBottomNav: true, bottomLabel: 'Agregar', highlight: true,
  },
  {
    label: 'Recordatorios', icon: 'notifications', route: '/recordatorios', section: 'principal',
    showInBottomNav: true, bottomLabel: 'Avisos', badge: 'reminders',
  },
  {
    label: 'Guía de conservación', icon: 'menu_book', route: '/consejos', section: 'principal',
    showInBottomNav: true, bottomLabel: 'Consejos',
  },
  { label: 'Lista de compras', icon: 'shopping_cart', route: '/compras', section: 'organizacion' },
  { label: 'Planificador', icon: 'calendar_month', route: '/planificador', section: 'organizacion' },
  { label: 'Desperdicio', icon: 'delete', route: '/desperdicio', section: 'organizacion' },
  { label: 'Familia', icon: 'group', route: '/familia', section: 'hogar', readOnlyFor: ['integrante'] },
  { label: 'Ajustes', icon: 'settings', route: '/ajustes', section: 'hogar' },
];

/** Route of the item that best matches the URL (longest prefix), so only one item is active. */
export function activeNavRoute(url: string): string | null {
  const path = url.split(/[?#]/)[0];
  const matches = NAV_ITEMS.filter((item) => path === item.route || path.startsWith(item.route + '/'));
  return matches.sort((a, b) => b.route.length - a.route.length)[0]?.route ?? null;
}

export function itemsOfSection(section: NavSection): NavItem[] {
  return NAV_ITEMS.filter((item) => item.section === section);
}
