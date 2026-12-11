export type Role = 'administrador' | 'integrante';

export const ROLES: readonly Role[] = ['administrador', 'integrante'];

export type Permission =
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

/** Demo user shown in the topbar for each role. */
export interface DemoUser {
  memberId: string;
  name: string;
  title: string;
  avatarColor: string;
}
