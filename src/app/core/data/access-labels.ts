import { AccessEndReason, AccountStatus, LoginResult } from '@core/models';

export const ACCOUNT_STATUS_LABELS: Record<AccountStatus, string> = {
  online: 'Conectado ahora',
  'left-open': 'Sesión sin cerrar',
  offline: 'Sin sesión',
  blocked: 'Cuenta bloqueada',
};

export const END_REASON_LABELS: Record<AccessEndReason, string> = {
  logout: 'Cerró sesión',
  'closed-by-admin': 'La cerró el Administrador',
  blocked: 'Cuenta bloqueada',
  'password-changed': 'Cambio de contraseña',
  deleted: 'Cuenta eliminada',
};

/** Shown in the login page to the person whose session was closed. */
export const CLOSED_SESSION_MESSAGES: Record<Exclude<AccessEndReason, 'logout'>, string> = {
  'closed-by-admin': 'El Administrador cerró tu sesión. Puedes volver a entrar.',
  blocked: 'El Administrador bloqueó tu cuenta. Habla con esa persona para recuperar el acceso.',
  'password-changed': 'Tu contraseña cambió. Entra con la nueva.',
  deleted: 'Tu cuenta ya no existe. Habla con el Administrador si necesitas entrar.',
};

export const LOGIN_ERROR_MESSAGES: Record<Exclude<LoginResult, 'ok'>, string> = {
  invalid: 'El usuario o la contraseña no son correctos.',
  blocked: 'Tu cuenta está bloqueada. Habla con el Administrador.',
  unsupported: 'Este navegador no puede comprobar la contraseña aquí. Abre la app con https o en localhost.',
  offline: 'No pudimos conectarnos con el servidor. Revisa tu internet e inténtalo de nuevo.',
};
