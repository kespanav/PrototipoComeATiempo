import { Recipe } from '@core/models';
import { normalizeText } from './text.utils';

const IGNORED = new Set(['quiero', 'preparar', 'hacer', 'cocinar', 'una', 'un', 'unos', 'unas', 'el', 'la', 'los', 'las', 'de', 'con', 'y', 'para', 'receta']);
const ALIASES: Record<string, string> = {
  fresa: 'frutilla', fresas: 'frutilla', licuado: 'batido', smoothie: 'batido',
  yogurt: 'yogur', guineo: 'platano', banana: 'platano', banano: 'platano',
  tallarines: 'fideo', pasta: 'fideo', patata: 'papa', patatas: 'papa',
};

function tokens(text: string): string[] {
  return normalizeText(text).split(/[^a-z0-9]+/)
    .filter((word) => word && !IGNORED.has(word))
    .map((word) => ALIASES[word] ?? word.replace(/s$/, ''));
}

export function matchesRecipeQuery(recipe: Recipe, query: string): boolean {
  if (!query.trim()) return true;
  const words = tokens(query);
  const title = tokens(recipe.title);
  return words.length > 0 && words.every((word) => title.some((part) => part.startsWith(word)));
}
