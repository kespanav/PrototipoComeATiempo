import { Permission, ROLES, Role } from '@core/models';

const MEMBER_PERMISSIONS: readonly Permission[] = [
  'household:use',
  'food:create',
  'food:edit',
  'food:delete-own',
  'reminder:manage',
  'organization:use',
  'family:view',
  'settings:personal',
];

/** Single source of truth: what each role can do. */
export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  administrador: ['users:manage', 'settings:personal', 'settings:reset'],
  responsable: [...MEMBER_PERMISSIONS, 'food:delete-any', 'family:manage'],
  integrante: MEMBER_PERMISSIONS,
};

/** First page of each role. */
export const HOME_BY_ROLE: Record<Role, string> = {
  administrador: '/usuarios',
  responsable: '/inicio',
  integrante: '/inicio',
};

export function roleHasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

/** Roles that own a permission, used in route `data.roles`. */
export function rolesWith(permission: Permission): Role[] {
  return ROLES.filter((role) => roleHasPermission(role, permission));
}
