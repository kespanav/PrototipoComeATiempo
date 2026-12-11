import { Permission, ROLES, Role } from '@core/models';

/** Single source of truth: what each role can do. */
export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  administrador: [
    'food:create',
    'food:edit',
    'food:delete-any',
    'food:delete-own',
    'reminder:manage',
    'organization:use',
    'family:view',
    'family:manage',
    'settings:personal',
    'settings:reset',
  ],
  integrante: [
    'food:create',
    'food:edit',
    'food:delete-own',
    'reminder:manage',
    'organization:use',
    'family:view',
    'settings:personal',
  ],
};

export function roleHasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

/** Roles that own a permission, used in route `data.roles`. */
export function rolesWith(permission: Permission): Role[] {
  return ROLES.filter((role) => roleHasPermission(role, permission));
}
