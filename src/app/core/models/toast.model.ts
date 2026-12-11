export type ToastTone = 'info' | 'success' | 'warning';

export interface ToastMessage {
  id: string;
  message: string;
  tone: ToastTone;
}
