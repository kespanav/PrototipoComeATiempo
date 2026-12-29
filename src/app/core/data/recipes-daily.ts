import { Recipe } from '@core/models';

/** Everyday recipes, mostly to use foods whose review date is close. */
export const DAILY_RECIPES: readonly Recipe[] = [
  {
    id: 'batido-frutilla', title: 'Batido de frutilla', emoji: '🥤', minutes: 5, servings: 2,
    summary: 'Una forma rápida de aprovechar la leche y las frutillas.',
    ingredients: [{ product: 'leche', amount: '2 tazas', use: [500, 'ml'] }, { product: 'frutillas', amount: '9 unidades', use: [9, 'unidades'] }],
    basics: ['Hielo (opcional)', 'Canela (opcional)'],
    steps: [
      'Lávate las manos y lava las frutillas con agua potable. Quítales las hojas.',
      'Pon las frutillas y la leche en la licuadora.',
      'Licúa durante 1 minuto, hasta que no queden trozos.',
      'Agrega hielo o canela si te gusta y sirve enseguida.',
    ],
    conditions: ['celiaquia'],
  },
  {
    id: 'yogur-frutas', title: 'Yogur con frutillas y manzana', emoji: '🍓', minutes: 8, servings: 2,
    summary: 'Desayuno o refrigerio sin cocción y sin azúcar añadida.',
    ingredients: [
      { product: 'yogur', amount: '2 unidades', use: [2, 'unidades'] },
      { product: 'frutillas', amount: '5 unidades', use: [5, 'unidades'] },
      { product: 'manzanas', amount: '1 unidad', use: [1, 'unidades'] },
    ],
    basics: ['Canela (opcional)'],
    steps: [
      'Lava bien las frutillas y la manzana.',
      'Corta la fruta en trozos pequeños.',
      'Sirve el yogur en dos tazones y coloca la fruta encima.',
      'Espolvorea canela si te gusta y sirve enseguida.',
    ],
    tip: 'Elige yogur natural, sin azúcar y bajo en grasa.',
    conditions: ['hipertension', 'diabetes', 'celiaquia'],
  },
  {
    id: 'tostadas-queso', title: 'Tostadas con queso y tomate', emoji: '🍞', minutes: 10, servings: 2,
    summary: 'Para aprovechar el pan y el queso fresco.',
    ingredients: [
      { product: 'pan', amount: '4 rebanadas', use: [0.2, 'paquetes'] },
      { product: 'queso', amount: '100 g', use: [100, 'g'] },
      { product: 'tomates', amount: '1 unidad', use: [1, 'unidades'] },
    ],
    basics: ['Orégano', 'Aceite de oliva (opcional)'],
    steps: [
      'Lava el tomate y córtalo en rodajas finas.',
      'Tuesta las rebanadas de pan por ambos lados.',
      'Coloca encima el queso y el tomate.',
      'Termina con orégano y unas gotas de aceite.',
    ],
    conditions: [],
  },
  {
    id: 'arroz-con-leche', title: 'Arroz con leche y canela', emoji: '🍚', minutes: 35, servings: 4,
    summary: 'Postre casero para usar la leche abierta.',
    ingredients: [{ product: 'leche', amount: '1 litro', use: [1, 'l'] }, { product: 'arroz', amount: '½ taza', use: [100, 'g'] }],
    basics: ['Canela en rama', 'Azúcar al gusto', 'Agua'],
    steps: [
      'Lava el arroz y cocínalo con 1 taza de agua y la canela hasta que el agua se consuma.',
      'Agrega la leche y cocina a fuego bajo unos 20 minutos, sin dejar de revolver.',
      'Endulza al gusto y cocina 5 minutos más.',
      'Sirve. Guarda lo que sobre en el refrigerador antes de 2 horas.',
    ],
    conditions: ['celiaquia'],
  },
  {
    id: 'menestra-huevo', title: 'Arroz con menestra y huevo', emoji: '🍳', minutes: 15, servings: 2,
    summary: 'Dale una nueva comida a lo que ya cocinaste.',
    ingredients: [
      { product: 'menestra', amount: '2 porciones', use: [2, 'porciones'] },
      { product: 'huevos', amount: '2 unidades', use: [2, 'unidades'] },
      { product: 'tomates', amount: '1 unidad', use: [1, 'unidades'] },
    ],
    basics: ['Aceite', 'Comino'],
    steps: [
      'Si está congelado, descongela el arroz con menestra dentro del refrigerador.',
      'Caliéntalo, revolviendo, hasta que esté bien caliente en todo su interior.',
      'Cocina los huevos hasta que la clara y la yema estén firmes.',
      'Lava y corta el tomate. Sirve todo junto.',
    ],
    conditions: [],
  },
  {
    id: 'tortilla-queso', title: 'Tortilla de queso y arvejas', emoji: '🧀', minutes: 15, servings: 2,
    summary: 'Cena rápida con queso fresco y verduras.',
    ingredients: [
      { product: 'huevos', amount: '3 unidades', use: [3, 'unidades'] },
      { product: 'queso', amount: '80 g', use: [80, 'g'] },
      { product: 'arvejas', amount: '½ taza', use: [75, 'g'] },
    ],
    basics: ['Aceite', 'Pimienta'],
    steps: [
      'Hierve las arvejas hasta que estén tiernas y escúrrelas.',
      'Bate los huevos y mezcla con el queso en cubos y las arvejas.',
      'Vierte la mezcla en una sartén con un poco de aceite, a fuego medio.',
      'Cocina por ambos lados hasta que el huevo esté firme por dentro.',
    ],
    conditions: ['celiaquia'],
  },
  {
    id: 'compota-manzana', title: 'Compota de manzana sin azúcar', emoji: '🍎', minutes: 25, servings: 3,
    summary: 'Para las manzanas que ya llevan varios días en casa.',
    ingredients: [{ product: 'manzanas', amount: '4 unidades', use: [4, 'unidades'] }],
    basics: ['Agua', 'Canela en rama'],
    steps: [
      'Lava, pela y corta las manzanas en cubos.',
      'Ponlas en una olla con 1 taza de agua y la canela.',
      'Cocina a fuego bajo 15 a 20 minutos, hasta que estén suaves.',
      'Aplasta con un tenedor. Sirve tibia o fría.',
    ],
    conditions: ['hipertension', 'colesterol', 'lactosa', 'celiaquia'],
  },
];
