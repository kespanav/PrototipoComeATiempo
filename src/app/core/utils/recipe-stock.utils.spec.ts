import { createMockFoods } from '@core/data/mock-foods';
import { RECIPES } from '@core/data/recipes';
import { displayFoodQuantity } from './fruit-quantity.utils';
import { matchRecipe } from './recipe-match.utils';

const now = new Date(2026, 11, 12, 15);
const foods = createMockFoods(now);
const recipe = (id: string) => RECIPES.find((item) => item.id === id)!;

describe('recipe stock', () => {
  it('shows an exact shortage even if some of the ingredient is at home', () => {
    const modified = foods.map((food) => food.id === 'f-manzanas' ? { ...food, quantity: 2 } : food);
    expect(matchRecipe(recipe('compota-manzana'), modified, now).missing[0].shortage).toEqual({ quantity: 2, unit: 'unidades' });
  });

  it('sums inventory lots and converts legacy fruit weights', () => {
    const fruit = foods.find((food) => food.id === 'f-frutillas')!;
    const legacy = { ...fruit, quantity: 100, unit: 'g' as const };
    expect(displayFoodQuantity(legacy)).toEqual({ quantity: 6, unit: 'unidades', approximate: true });
    const modified = foods.filter((food) => food.id !== fruit.id);
    expect(matchRecipe(recipe('batido-frutilla'), [...modified, legacy], now).missing[0].shortage).toEqual({ quantity: 3, unit: 'unidades' });
    expect(matchRecipe(recipe('batido-frutilla'), [...modified, legacy, { ...fruit, id: 'second', quantity: 3 }], now).missing).toEqual([]);
  });
});
