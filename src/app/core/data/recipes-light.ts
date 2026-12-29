import { Recipe } from '@core/models';

/** Light recipes that also follow the general guidance of `health-conditions.ts`. */
export const LIGHT_RECIPES: readonly Recipe[] = [
  {
    id: 'ensalada-frutas', title: 'Ensalada de frutas: frutillas y manzana', emoji: '🍏', minutes: 10, servings: 2,
    summary: 'Fruta fresca, sin azúcar añadida ni lácteos.',
    ingredients: [
      { product: 'frutillas', amount: '9 unidades', use: [9, 'unidades'] },
      { product: 'manzanas', amount: '1 unidad', use: [1, 'unidades'] },
      { product: 'naranjas', amount: '1 unidad', use: [1, 'unidades'] },
    ],
    basics: ['Hojas de menta (opcional)'],
    steps: [
      'Lava bien toda la fruta con agua potable.',
      'Corta las frutillas y la manzana en trozos.',
      'Exprime la naranja encima y mezcla.',
      'Sirve enseguida.',
    ],
    conditions: ['hipertension', 'colesterol', 'lactosa', 'celiaquia'],
  },
  {
    id: 'batido-sin-lactosa', title: 'Batido de frutilla sin lactosa', emoji: '🍹', minutes: 5, servings: 2,
    summary: 'El batido de siempre, con leche deslactosada.',
    ingredients: [
      { product: 'leche-sin-lactosa', amount: '2 tazas', use: [500, 'ml'] },
      { product: 'frutillas', amount: '9 unidades', use: [9, 'unidades'] },
    ],
    basics: ['Hielo (opcional)', 'Canela (opcional)'],
    steps: [
      'Lava las frutillas con agua potable y quítales las hojas.',
      'Ponlas en la licuadora con la leche sin lactosa.',
      'Licúa durante 1 minuto y sirve enseguida.',
    ],
    conditions: ['lactosa', 'celiaquia'],
  },
  {
    id: 'avena-manzana', title: 'Avena cocida con manzana', emoji: '🥣', minutes: 15, servings: 2,
    summary: 'Desayuno con fibra, preparado con agua y sin azúcar.',
    ingredients: [{ product: 'avena', amount: '1 taza', use: [90, 'g'] }, { product: 'manzanas', amount: '1 unidad', use: [1, 'unidades'] }],
    basics: ['Agua', 'Canela'],
    steps: [
      'Lava la manzana y córtala en cubos pequeños.',
      'Hierve 2 tazas de agua con la canela y la manzana.',
      'Agrega la avena y cocina 5 a 8 minutos a fuego bajo, revolviendo.',
      'Deja reposar 2 minutos y sirve.',
    ],
    conditions: ['hipertension', 'colesterol', 'lactosa'],
  },
  {
    id: 'sopa-sin-sal', title: 'Sopa de verduras sin sal añadida', emoji: '🍜', minutes: 35, servings: 4,
    summary: 'El sabor viene de las hierbas y las verduras.',
    ingredients: [
      { product: 'zanahorias', amount: '2 unidades', use: [2, 'unidades'] },
      { product: 'papas', amount: '2 unidades', use: [2, 'unidades'] },
      { product: 'arvejas', amount: '½ taza', use: [75, 'g'] },
      { product: 'cebolla', amount: '1 unidad', use: [1, 'unidades'] },
    ],
    basics: ['Agua', 'Ajo', 'Cilantro o perejil', 'Aceite vegetal (1 cucharada)'],
    steps: [
      'Lava, pela y pica las verduras.',
      'Sofríe la cebolla y el ajo con el aceite durante 3 minutos.',
      'Agrega las verduras y 6 tazas de agua. Cocina 25 minutos.',
      'Termina con cilantro. Evita los cubos de caldo: suelen tener mucha sal.',
    ],
    conditions: ['hipertension', 'colesterol', 'lactosa', 'celiaquia'],
  },
  {
    id: 'pescado-horno', title: 'Pescado al horno con ensalada', emoji: '🐟', minutes: 35, servings: 2,
    summary: 'Proteína magra con papa al horno y verduras.',
    ingredients: [
      { product: 'pescado', amount: '2 filetes', use: [300, 'g'] },
      { product: 'papas', amount: '1 unidad', use: [1, 'unidades'] },
      { product: 'lechuga', amount: '6 hojas', use: [0.5, 'unidades'] },
      { product: 'tomates', amount: '1 unidad', use: [1, 'unidades'] },
      { product: 'limones', amount: '1 unidad', use: [1, 'unidades'] },
    ],
    basics: ['Ajo', 'Orégano', 'Aceite de oliva (1 cucharada)'],
    steps: [
      'Precalienta el horno a 180 °C. Lava las verduras.',
      'Corta la papa en rodajas finas y hornéala 10 minutos.',
      'Agrega el pescado con ajo, limón y orégano. Hornea 15 a 20 minutos, hasta que se deshaga con un tenedor.',
      'Sirve con ensalada de lechuga y tomate hasta cubrir la mitad del plato.',
    ],
    conditions: ['hipertension', 'diabetes', 'colesterol', 'lactosa', 'celiaquia'],
  },
];
