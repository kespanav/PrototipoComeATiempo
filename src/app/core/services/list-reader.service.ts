import { Injectable } from '@angular/core';
import { ShoppingDraft } from '@core/models';

const MESSAGES: Record<string, string> = {
  limit: 'Se alcanzó el límite de lecturas por ahora. Intenta más tarde o agrega los productos a mano.',
  key: 'La lectura de hojas todavía no está configurada. Agrega los productos a mano.',
  sheet: 'No pudimos usar ese archivo. Prueba con otra foto u otro PDF.',
};
const GENERIC = 'No pudimos leer la hoja en este momento. Intenta de nuevo o agrega los productos a mano.';

/**
 * Reads the photo or PDF of a shopping list. The file goes to the function `api/read-list.mjs`,
 * which asks Gemini; the key is never in the app. Errors carry a message ready to show.
 */
@Injectable({ providedIn: 'root' })
export class ListReaderService {
  async read(sheet: string, signal: AbortSignal): Promise<ShoppingDraft[]> {
    if (!navigator.onLine) throw new Error('No tienes conexión a internet. Conéctate para leer la hoja.');
    const { ok, body } = await this.send(sheet, signal);
    if (!ok) throw new Error(MESSAGES[body?.code ?? ''] ?? GENERIC);
    if (!body?.items) throw new Error(GENERIC);
    if (body.items.length === 0) throw new Error('No encontramos productos en la hoja. Comprueba que se vea completa y con buena luz.');
    return body.items;
  }

  private async send(sheet: string, signal: AbortSignal): Promise<{ ok: boolean; body: ReadResponse | null }> {
    try {
      const response = await fetch('/api/read-list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sheet }),
        signal,
      });
      return { ok: response.ok, body: (await response.json().catch(() => null)) as ReadResponse | null };
    } catch {
      throw new Error(GENERIC);
    }
  }
}

interface ReadResponse {
  items?: ShoppingDraft[];
  code?: string;
}
