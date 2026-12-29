import { NON_FOOD_WORDS, PRODUCTS } from '@core/data/products';
import { FoodItem, Product } from '@core/models';
import { normalizeText } from './text.utils';

const wordsOf = (text: string): string[] => normalizeText(text).split(/[^a-z0-9]+/).filter(Boolean);

const samePlural = (a: string, b: string): boolean => a === b || a + 's' === b || a + 'es' === b;

/** Same word, ignoring the Spanish plural: "limon" = "limones". */
const sameWord = (a: string, b: string): boolean => samePlural(a, b) || samePlural(b, a);

/** Number of words of the product name that the text starts with (0 when it is another product). */
function matchLength(text: string, product: Product): number {
  const words = wordsOf(text);
  const lengths = [product.name, ...(product.aliases ?? [])].map((name) => {
    const expected = wordsOf(name);
    return expected.every((word, i) => words[i] !== undefined && sameWord(word, words[i])) ? expected.length : 0;
  });
  return Math.max(...lengths);
}

/** "Leche (abierta)" is milk; "Crema de leche" is not, because it starts with another word. */
export function isProduct(text: string, product: Product): boolean {
  return matchLength(text, product) > 0;
}

/** Cooked dishes never count as a raw ingredient: "Arroz con menestra" is not rice. */
export function foodIsProduct(food: Pick<FoodItem, 'name' | 'category'>, product: Product): boolean {
  const preparedMismatch = (food.category === 'preparados') !== (product.category === 'preparados');
  const known = findProduct(food.name);
  return !preparedMismatch && (known ? known.id === product.id : isProduct(food.name, product));
}

/** Most specific known product for a free text ("Leche sin lactosa" before "Leche"). */
export function findProduct(text: string): Product | undefined {
  return PRODUCTS.map((product) => ({ product, length: matchLength(text, product) }))
    .filter((candidate) => candidate.length > 0)
    .sort((a, b) => b.length - a.length)[0]?.product;
}

/** Household products (detergent, paper…) that do not belong in the food inventory. */
export function isNonFood(text: string): boolean {
  return wordsOf(text).some((word) => NON_FOOD_WORDS.some((nonFood) => sameWord(nonFood, word)));
}
