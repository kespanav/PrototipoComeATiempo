import { Injectable, inject } from '@angular/core';
import { ChatReply } from '@core/models';
import { SupabaseService } from './storage/supabase.service';

const GENERIC = 'No pudimos obtener la receta. Inténtalo nuevamente en un momento.';
const ERRORS: Record<string, string> = {
  question: 'Solo puedo ayudarte con ingredientes y recetas de cocina. Escribe el nombre de un plato.',
  forbidden: 'No pudimos validar tu sesión. Vuelve a entrar para usar el asistente.',
  health: 'Usa las recetas que toman en cuenta tu perfil de salud.',
  limit: 'Has alcanzado el límite de consultas por ahora. Espera un momento.',
  key: 'El asistente de cocina aún no está configurado en el servidor.',
  config: 'El asistente de cocina aún no está configurado en el servidor.',
};

@Injectable({ providedIn: 'root' })
export class RecipeChatService {
  private readonly supabase = inject(SupabaseService);

  async ask(question: string, signal: AbortSignal): Promise<ChatReply> {
    if (!navigator.onLine) throw new Error('Conéctate a internet para consultar una receta.');
    const token = this.supabase.enabled ? await this.supabase.accessToken() : undefined;
    if (this.supabase.enabled && !token) throw new Error(ERRORS['forbidden']);
    const response = await fetch('/api/recipe-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ question }),
      signal,
    }).catch(() => { throw new Error(GENERIC); });
    const body = await response.json().catch(() => null) as (ChatReply & { code?: string }) | null;
    if (!response.ok) throw new Error(ERRORS[body?.code ?? ''] ?? GENERIC);
    if (body?.kind !== 'recipe' && body?.kind !== 'clarification' && body?.kind !== 'out_of_scope') throw new Error(GENERIC);
    return body;
  }
}
