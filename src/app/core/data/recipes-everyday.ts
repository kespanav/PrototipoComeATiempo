import { Recipe } from '@core/models';

/** Additional everyday dishes for searching by name. */
export const EVERYDAY_RECIPES: readonly Recipe[] = [
  {
    id: 'arroz-pollo', title: 'Arroz con pollo', emoji: '🍗', minutes: 40, servings: 3,
    summary: 'Arroz con pollo y verduras para compartir.',
    ingredients: [
      { product: 'arroz', amount: '200 g', use: [200, 'g'] },
      { product: 'pollo', amount: '400 g', use: [400, 'g'] },
      { product: 'zanahorias', amount: '1 unidad', use: [1, 'unidades'] },
      { product: 'arvejas', amount: '100 g', use: [100, 'g'] },
      { product: 'cebolla', amount: '1 unidad', use: [1, 'unidades'] },
    ],
    basics: ['Agua', 'Aceite', 'Ajo', 'Condimentos'],
    steps: ['Cocina el arroz según las instrucciones de su envase.', 'Lava y pica las verduras.', 'Cocina el pollo por completo, separado de las verduras crudas.', 'Saltea las verduras y mezcla con el arroz y el pollo cocidos.'],
    conditions: [],
  },
  {
    id: 'fideos-tomate', title: 'Fideos con salsa de tomate', emoji: '🍝', minutes: 25, servings: 2,
    summary: 'Pasta con salsa casera de tomate y cebolla.',
    ingredients: [
      { product: 'fideos', amount: '1 paquete', use: [1, 'paquetes'] },
      { product: 'tomates', amount: '3 unidades', use: [3, 'unidades'] },
      { product: 'cebolla', amount: '1 unidad', use: [1, 'unidades'] },
    ],
    basics: ['Agua', 'Aceite', 'Ajo', 'Orégano'],
    steps: ['Cocina los fideos según el envase.', 'Lava y pica los tomates y la cebolla.', 'Sofríe la cebolla, agrega el tomate y cocina hasta obtener una salsa.', 'Mezcla con los fideos escurridos.'],
    conditions: [],
  },
  {
    id: 'ensalada-atun', title: 'Ensalada de atún', emoji: '🥗', minutes: 15, servings: 2,
    summary: 'Ensalada de verduras con atún en lata.',
    ingredients: [
      { product: 'atun', amount: '1 lata', use: [1, 'unidades'] },
      { product: 'lechuga', amount: '1 unidad', use: [1, 'unidades'] },
      { product: 'tomates', amount: '2 unidades', use: [2, 'unidades'] },
      { product: 'limones', amount: '1 unidad', use: [1, 'unidades'] },
    ],
    basics: ['Aceite (opcional)'],
    steps: ['Lava las verduras con agua potable.', 'Pica los tomates y corta la lechuga.', 'Escurre el atún y mezcla con las verduras.', 'Añade el jugo de limón.'],
    conditions: [],
  },
  {
    id: 'batido-platano', title: 'Batido de plátano', emoji: '🥤', minutes: 5, servings: 2,
    summary: 'Una bebida sencilla con leche y plátanos.',
    ingredients: [
      { product: 'platanos', amount: '2 unidades', use: [2, 'unidades'] },
      { product: 'leche', amount: '2 tazas', use: [500, 'ml'] },
    ],
    basics: ['Canela (opcional)'],
    steps: ['Pela los plátanos.', 'Colócalos en la licuadora con la leche.', 'Licúa y sirve.'],
    conditions: [],
  },
];
