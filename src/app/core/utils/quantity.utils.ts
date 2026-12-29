import { UNIT_LABELS } from '@core/data/labels';
import { FoodUnit } from '@core/models';
import { normalizeText } from './text.utils';

export interface Quantity {
  quantity: number;
  unit: FoodUnit;
}

const SINGULAR: Partial<Record<FoodUnit, string>> = {
  unidades: 'unidad',
  l: 'litro',
  porciones: 'porción',
  paquetes: 'paquete',
};

const UNIT_PATTERNS: readonly [RegExp, FoodUnit][] = [
  [/^(kg|kgs|kilos?|kilogramos?)$/, 'kg'],
  [/^(g|gr|grs|gramos?)$/, 'g'],
  [/^(l|lt|lts|litros?)$/, 'l'],
  [/^(ml|mililitros?)$/, 'ml'],
  [/^(porcion|porciones)$/, 'porciones'],
  [/^(paquetes?|fundas?|bolsas?|cajas?)$/, 'paquetes'],
];

/** "1 litro", "2 litros", "500 g". */
export function formatQuantity(quantity: number, unit: FoodUnit): string {
  return `${String(quantity).replace('.', ',')} ${(quantity === 1 && SINGULAR[unit]) || UNIT_LABELS[unit]}`;
}

/** Reads "12 unidades", "1/2 kg", "1,5 l" or "2 docenas"; undefined when there is no number. */
export function parseQuantity(text: string | undefined, strict = false): Quantity | undefined {
  const match = /^(\d+(?:[.,]\d+)?)(?:\/(\d+))?\s*([a-z]*)/.exec(normalizeText(text ?? ''));
  if (!match || (strict && match[0].trim() !== normalizeText(text ?? ''))) return undefined;
  const [, amount, divisor, word] = match;
  const quantity = Number(amount.replace(',', '.')) / Number(divisor ?? 1);
  if (!Number.isFinite(quantity) || quantity <= 0) return undefined;
  if (word.startsWith('docena')) return { quantity: quantity * 12, unit: 'unidades' };
  const unit = UNIT_PATTERNS.find(([pattern]) => pattern.test(word))?.[1];
  if (strict && !unit && word && !/^unidad(?:es)?$/.test(word)) return undefined;
  return { quantity, unit: unit ?? 'unidades' };
}
