import { Injectable, signal } from '@angular/core';
import { ToastMessage, ToastTone } from '@core/models';
import { createId } from '@core/utils/id.utils';

/** Queue of short, non-blocking messages shown by `toast-container`. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly state = signal<readonly ToastMessage[]>([]);
  readonly toasts = this.state.asReadonly();

  show(message: string, tone: ToastTone = 'info', durationMs = 4500): void {
    const toast: ToastMessage = { id: createId('toast'), message, tone };
    this.state.update((list) => [...list.slice(-2), toast]);
    setTimeout(() => this.dismiss(toast.id), durationMs);
  }

  success(message: string): void {
    this.show(message, 'success');
  }

  dismiss(id: string): void {
    this.state.update((list) => list.filter((toast) => toast.id !== id));
  }
}
