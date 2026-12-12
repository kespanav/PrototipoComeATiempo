/** `administrador` runs the application (accounts and access); the other two live in the household. */
export type Role = 'administrador' | 'responsable' | 'integrante';
export type HouseholdRole = Exclude<Role, 'administrador'>;

export const ROLES: readonly Role[] = ['administrador', 'responsable', 'integrante'];
export const HOUSEHOLD_ROLES: readonly HouseholdRole[] = ['responsable', 'integrante'];

export type Permission =
  | 'users:manage'
  | 'household:use'
  | 'food:create'
  | 'food:edit'
  | 'food:delete-any'
  | 'food:delete-own'
  | 'reminder:manage'
  | 'organization:use'
  | 'family:view'
  | 'family:manage'
  | 'settings:personal'
  | 'settings:reset';
