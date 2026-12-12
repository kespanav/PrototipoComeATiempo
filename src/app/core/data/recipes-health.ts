import { HealthConditionId, Recipe } from '@core/models';

const NO_DAIRY_NO_GLUTEN: readonly HealthConditionId[] = ['lactosa', 'celiaquia'];
const HEART: readonly HealthConditionId[] = ['hipertension', 'colesterol'];

/** Recipes written following the general guidance of `health-conditions.ts`. */
export const HEALTH_RECIPES: readonly Recipe[] = [
  {
    id: 'lentejas-verduras', title: 'Lentejas guisadas con verduras', emoji: '🍲', minutes: 45, servings: 4,
    summary: 'Legumbres con verduras y limón, sin sal añadida.',
    ingredients: [
      { product: 'lentejas', amount: '1 taza', use: [200, 'g'] },
      { product: 'zanahorias', amount: '2 unidades', use: [2, 'unidades'] },
      { product: 'tomates', amount: '2 unidades', use: [2, 'unidades'] },
      { product: 'cebolla', amount: '1 unidad', use: [1, 'unidades'] },
      { product: 'limones', amount: '1 unidad', use: [1, 'unidades'] },
    ],
    basics: ['Agua', 'Ajo', 'Comino', 'Aceite vegetal (1 cucharada)'],
    steps: [
      'Revisa y lava las lentejas. Lava y pica las verduras.',
      'Sofríe la cebolla, el ajo y el tomate con el aceite durante 5 minutos.',
      'Agrega las lentejas, la zanahoria y 4 tazas de agua.',
      'Cocina a fuego medio 30 a 35 minutos, hasta que estén suaves.',
      'Sazona con comino, sin sal, y agrega el limón al servir.',
    ],
    tip: 'Acompaña con una porción grande de ensalada. Revisa la etiqueta de las lentejas si evitas el gluten.',
    conditions: [...HEART, 'diabetes', 'anemia', ...NO_DAIRY_NO_GLUTEN],
  },
  {
    id: 'ensalada-lentejas', title: 'Ensalada de lentejas y tomate', emoji: '🥗', minutes: 35, servings: 3,
    summary: 'Plato fresco con hierro de las legumbres y vitamina C.',
    ingredients: [
      { product: 'lentejas', amount: '1 taza', use: [200, 'g'] },
      { product: 'tomates', amount: '2 unidades', use: [2, 'unidades'] },
      { product: 'lechuga', amount: '4 hojas', use: [0.25, 'unidades'] },
      { product: 'limones', amount: '1 unidad', use: [1, 'unidades'] },
    ],
    basics: ['Agua', 'Aceite de oliva (1 cucharada)', 'Orégano'],
    steps: [
      'Cocina las lentejas en agua hasta que estén suaves. Escúrrelas y deja que se entibien.',
      'Lava bien la lechuga, los tomates y el limón, y pícalos.',
      'Mezcla todo en un tazón grande, con más verduras que lentejas.',
      'Aliña con limón, aceite y orégano, sin sal.',
    ],
    conditions: [...HEART, 'diabetes', 'anemia', ...NO_DAIRY_NO_GLUTEN],
  },
  {
    id: 'pollo-brocoli', title: 'Pollo con brócoli y arroz integral', emoji: '🥦', minutes: 40, servings: 2,
    summary: 'Servido con el método del plato: la mitad son verduras.',
    ingredients: [
      { product: 'pollo', amount: '2 porciones, sin piel', use: [300, 'g'] },
      { product: 'brocoli', amount: '1 unidad', use: [1, 'unidades'] },
      { product: 'arroz-integral', amount: '½ taza', use: [100, 'g'] },
      { product: 'limones', amount: '1 unidad', use: [1, 'unidades'] },
    ],
    basics: ['Agua', 'Ajo', 'Orégano', 'Aceite vegetal (1 cucharada)'],
    steps: [
      'Cocina el arroz integral en agua, sin sal, hasta que esté suave.',
      'Sazona el pollo con ajo, orégano y limón.',
      'Cocínalo a la plancha hasta que no quede rosado por dentro. Si ya estaba cocido, caliéntalo muy bien.',
      'Lava el brócoli y cocínalo al vapor 5 minutos.',
      'Sirve medio plato de brócoli, un cuarto de pollo y un cuarto de arroz.',
    ],
    conditions: [...HEART, 'diabetes', ...NO_DAIRY_NO_GLUTEN],
  },
  {
    id: 'ensalada-pollo', title: 'Ensalada fresca con pollo', emoji: '🥬', minutes: 20, servings: 2,
    summary: 'Verduras sin almidón con proteína magra.',
    ingredients: [
      { product: 'pollo', amount: '2 porciones, sin piel', use: [300, 'g'] },
      { product: 'lechuga', amount: '6 hojas', use: [0.5, 'unidades'] },
      { product: 'tomates', amount: '2 unidades', use: [2, 'unidades'] },
      { product: 'pepino', amount: '1 unidad', use: [1, 'unidades'] },
    ],
    basics: ['Aceite de oliva (1 cucharada)', 'Vinagre o limón', 'Orégano'],
    steps: [
      'Lava bien todas las verduras y pícalas en una tabla limpia.',
      'Cocina el pollo a la plancha hasta que no quede rosado por dentro. Si ya estaba cocido, caliéntalo muy bien.',
      'Corta el pollo en tiras, en una tabla distinta a la de las verduras.',
      'Mezcla todo y aliña con aceite, limón y orégano, sin sal.',
    ],
    conditions: [...HEART, 'diabetes', ...NO_DAIRY_NO_GLUTEN],
  },
  {
    id: 'carne-brocoli', title: 'Carne salteada con brócoli y tomate', emoji: '🥘', minutes: 25, servings: 3,
    summary: 'Hierro de la carne junto con verduras con vitamina C.',
    ingredients: [
      { product: 'carne', amount: '300 g', use: [300, 'g'] },
      { product: 'brocoli', amount: '1 unidad', use: [1, 'unidades'] },
      { product: 'tomates', amount: '2 unidades', use: [2, 'unidades'] },
      { product: 'cebolla', amount: '1 unidad', use: [1, 'unidades'] },
    ],
    basics: ['Ajo', 'Comino', 'Aceite vegetal (1 cucharada)'],
    steps: [
      'Si la carne está congelada, descongélala dentro del refrigerador.',
      'Lava y pica las verduras en una tabla distinta a la de la carne.',
      'Cocina la carne con el ajo y la cebolla hasta que no quede rosada.',
      'Agrega el tomate y el brócoli, tapa y cocina 8 minutos. Sirve caliente.',
    ],
    conditions: ['anemia', ...NO_DAIRY_NO_GLUTEN],
  },
];
