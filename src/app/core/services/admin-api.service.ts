import { Injectable, inject } from '@angular/core';
import { SupabaseService } from './storage/supabase.service';
import { ToastService } from './toast.service';

export type AdminAction = 'create' | 'rename' | 'password' | 'delete';

const MESSAGES: Record<string, string> = {
  config: 'La administración de cuentas todavía no está configurada en Vercel.',
  taken: 'Ese nombre de usuario ya está en uso. Elige otro.',
  password: 'La contraseña es muy débil. Prueba con una más larga.',
  forbidden: 'Solo el Administrador puede hacer este cambio. Vuelve a entrar e inténtalo de nuevo.',
};
const GENERIC = 'No pudimos guardar el cambio de la cuenta. Revisa tu conexión e inténtalo de nuevo.';

/**
 * Account changes that need the secret key of Supabase (create, rename, change a password, delete).
 * They run in the Vercel function `api/admin-users.mjs`; the key never reaches the browser.
 * Returns false after telling the person what went wrong.
 */
@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private readonly supabase = inject(SupabaseService);
  private readonly toast = inject(ToastService);

  async send(action: AdminAction, payload: Record<string, string>): Promise<boolean> {
    try {
      const response = await fetch('/api/admin-users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await this.supabase.accessToken()}` },
        body: JSON.stringify({ ...payload, action }),
      });
      if (response.ok) return true;
      const body: { code?: string } | null = await response.json().catch(() => null);
      this.toast.show(MESSAGES[body?.code ?? ''] ?? GENERIC, 'warning', 7000);
    } catch {
      this.toast.show(GENERIC, 'warning', 7000);
    }
    return false;
  }
}
