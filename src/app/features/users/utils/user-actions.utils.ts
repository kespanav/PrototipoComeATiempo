import { AccountView } from '@core/models';

export type UserAction = 'password' | 'close' | 'block' | 'unblock' | 'remove';
export type ConfirmableAction = Exclude<UserAction, 'password'>;

interface ConfirmText {
  title: string;
  message: string;
  confirmLabel: string;
}

const CONFIRM_TEXT: Record<ConfirmableAction, (name: string) => ConfirmText> = {
  close: (name) => ({
    title: 'Cerrar sesión',
    message: `${name} saldrá de la app y tendrá que entrar de nuevo. Lo que ya guardó no se pierde.`,
    confirmLabel: 'Cerrar sesión',
  }),
  block: (name) => ({
    title: 'Bloquear cuenta',
    message: `${name} no podrá entrar hasta que desbloquees su cuenta. Si tiene la app abierta, se cerrará su sesión.`,
    confirmLabel: 'Bloquear',
  }),
  unblock: (name) => ({
    title: 'Desbloquear cuenta',
    message: `${name} podrá volver a entrar con su misma contraseña.`,
    confirmLabel: 'Desbloquear',
  }),
  remove: (name) => ({
    title: 'Eliminar cuenta',
    message: `${name} perderá el acceso y esto no se puede deshacer. Los alimentos que registró y su lugar en Familia se conservan.`,
    confirmLabel: 'Eliminar cuenta',
  }),
};

export const confirmText = (action: ConfirmableAction, user: AccountView): ConfirmText => CONFIRM_TEXT[action](user.name);
