import { PRODUCTS } from '@core/data/products';
import { FoodItem, Product } from '@core/models';
import { kindOf } from './food-kind.utils';
import { normalizeText } from './text.utils';

const ALIASES: readonly string[][] = [
  ['cilantro', 'culantro', 'coriandro'], ['yuca', 'mandioca'], ['achiote', 'annatto'],
  ['pimiento', 'pimiento morron'], ['ajo', 'diente de ajo'], ['platano verde', 'verde'],
  ['pechuga', 'pechuga de pollo'], ['cebolla', 'cebolla blanca'], ['zanahoria', 'zanahoria fresca'],
  ['pollo', 'pollo en presas', 'pollo troceado', 'pollo crudo', 'presas de pollo'],
  ['tomate', 'tomate rinon', 'tomate de rinon'], ['cebolla roja', 'cebolla paitena'],
  ['pimiento', 'pimiento verde', 'pimiento morron'], ['comino', 'comino molido'], ['sal', 'sal fina'],
];

const words = (name: string): string[] => normalizeText(name)
  .replace(/\b(abiert[oa]s?|congelad[oa]s?|refrigerad[oa]s?)\b/g, '')
  .split(/[^a-z0-9]+/).filter(Boolean);

function sameWord(a: string, b: string): boolean {
  return a === b || a + 's' === b || a + 'es' === b || b + 's' === a || b + 'es' === a;
}

export function sameIngredient(a: string, b: string): boolean {
  const left = words(a);
  const right = words(b);
  return left.length > 0 && left.length === right.length && left.every((word, i) => sameWord(word, right[i]));
}

function sameAlias(a: string, b: string): boolean {
  return ALIASES.some((group) => group.some((name) => sameIngredient(a, name)) &&
    group.some((name) => sameIngredient(b, name)));
}

export function exactProduct(name: string): Product | undefined {
  return PRODUCTS.find((product) => [product.name, ...(product.id === 'jugo' ? [] : product.aliases ?? [])]
    .some((alias) => sameIngredient(name, alias) || sameAlias(name, alias)));
}

export function matchesChatIngredient(name: string, food: FoodItem): boolean {
  if (kindOf(food) === 'preparadas') return sameIngredient(name, food.name) &&
    /\b(cocid[oa]s?|preparad[oa]s?|asad[oa]s?)\b/.test(normalizeText(name));
  return matchesChatIngredientName(name, food.name);
}

export function matchesChatIngredientName(name: string, other: string): boolean {
  if (sameIngredient(name, other) || sameAlias(name, other)) return true;
  const product = exactProduct(name);
  return !!product && exactProduct(other)?.id === product.id;
}
