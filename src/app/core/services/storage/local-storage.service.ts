import { Injectable, inject } from '@angular/core';
import { ToastService } from '../toast.service';

const PREFIX = 'come-a-tiempo:';

/** Thin, fault-tolerant wrapper around `window.localStorage`. */
@Injectable({ providedIn: 'root' })
export class LocalStorageService {
  private readonly toast = inject(ToastService);

  read<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw === null ? null : (JSON.parse(raw) as T);
    } catch {
      return null;
    }
  }

  write<T>(key: string, value: T): boolean {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch {
      this.toast.show(
        'No pudimos guardar los cambios: el espacio del navegador está lleno. Prueba con una foto más pequeña.',
        'warning',
      );
      return false;
    }
  }

  remove(key: string): void {
    localStorage.removeItem(PREFIX + key);
  }
}
