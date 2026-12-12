import { FoodCategory, Product, ProductId } from '@core/models';

/** Common products: category and usual place, used to move purchases to the inventory. */
export const PRODUCTS: readonly Product[] = [
  { id: 'leche', name: 'Leche', category: 'lacteos', location: 'refrigerador', quantity: 1, unit: 'l', same: { unidades: 1, paquetes: 1, porciones: 4 } },
  { id: 'leche-sin-lactosa', name: 'Leche sin lactosa', aliases: ['leche deslactosada'], category: 'lacteos', location: 'refrigerador', quantity: 1, unit: 'l', same: { unidades: 1, paquetes: 1, porciones: 4 } },
  { id: 'yogur', name: 'Yogur natural', aliases: ['yogur', 'yogurt'], category: 'lacteos', location: 'refrigerador', quantity: 4, unit: 'unidades', same: { g: 500, paquetes: 1, l: 0.5, porciones: 4 } },
  { id: 'queso', name: 'Queso fresco', aliases: ['queso'], category: 'lacteos', location: 'refrigerador', quantity: 250, unit: 'g', same: { unidades: 1, paquetes: 1, porciones: 8 } },
  { id: 'huevos', name: 'Huevos', category: 'otros', location: 'refrigerador', quantity: 12, unit: 'unidades', same: { paquetes: 1, g: 600 } },
  { id: 'frutillas', name: 'Frutillas', aliases: ['fresas'], category: 'frutas', location: 'refrigerador', quantity: 500, unit: 'g', same: { paquetes: 1, unidades: 30, porciones: 3 } },
  { id: 'manzanas', name: 'Manzanas', category: 'frutas', location: 'refrigerador', quantity: 4, unit: 'unidades', same: { g: 600, paquetes: 1 } },
  { id: 'platanos', name: 'Plátanos', aliases: ['guineo', 'banana', 'banano'], category: 'frutas', location: 'despensa', quantity: 6, unit: 'unidades' },
  { id: 'naranjas', name: 'Naranjas', category: 'frutas', location: 'refrigerador', quantity: 6, unit: 'unidades', same: { g: 900, paquetes: 1 } },
  { id: 'limones', name: 'Limones', category: 'frutas', location: 'refrigerador', quantity: 4, unit: 'unidades', same: { g: 240, paquetes: 1 } },
  { id: 'avena', name: 'Avena en hojuelas', aliases: ['avena'], category: 'granos', location: 'despensa', quantity: 500, unit: 'g', same: { unidades: 1, paquetes: 1 } },
  { id: 'pan', name: 'Pan integral', aliases: ['pan'], category: 'granos', location: 'despensa', quantity: 1, unit: 'paquetes', same: { g: 500, porciones: 10 } },
  { id: 'arroz', name: 'Arroz', category: 'granos', location: 'despensa', quantity: 1, unit: 'kg', same: { unidades: 1, paquetes: 1 } },
  { id: 'arroz-integral', name: 'Arroz integral', category: 'granos', location: 'despensa', quantity: 1, unit: 'kg', same: { unidades: 1, paquetes: 1 } },
  { id: 'lentejas', name: 'Lentejas', category: 'granos', location: 'despensa', quantity: 500, unit: 'g', same: { unidades: 1, paquetes: 1 } },
  { id: 'frejoles', name: 'Fréjoles', aliases: ['frijoles', 'porotos'], category: 'granos', location: 'despensa', quantity: 500, unit: 'g' },
  { id: 'fideos', name: 'Fideos', aliases: ['tallarines', 'pasta'], category: 'granos', location: 'despensa', quantity: 1, unit: 'paquetes' },
  { id: 'azucar', name: 'Azúcar', category: 'otros', location: 'despensa', quantity: 1, unit: 'kg' },
  { id: 'aceite', name: 'Aceite', category: 'otros', location: 'despensa', quantity: 1, unit: 'l' },
  { id: 'carne', name: 'Carne molida', aliases: ['carne', 'res'], category: 'carnes', location: 'refrigerador', quantity: 500, unit: 'g', same: { paquetes: 1, porciones: 4 } },
  { id: 'pollo', name: 'Pollo', aliases: ['pechuga', 'filete de pollo', 'presas de pollo'], category: 'carnes', location: 'refrigerador', quantity: 500, unit: 'g', same: { paquetes: 1, porciones: 3.33 } },
  { id: 'pescado', name: 'Pescado', aliases: ['filete de pescado', 'tilapia', 'corvina'], category: 'carnes', location: 'refrigerador', quantity: 500, unit: 'g', same: { paquetes: 1, porciones: 3.33 } },
  { id: 'atun', name: 'Atún en lata', aliases: ['atun', 'lata de atun'], category: 'otros', location: 'despensa', quantity: 2, unit: 'unidades' },
  { id: 'tomates', name: 'Tomates', category: 'verduras', location: 'refrigerador', quantity: 500, unit: 'g', same: { unidades: 4, paquetes: 1 } },
  { id: 'cebolla', name: 'Cebolla', category: 'verduras', location: 'despensa', quantity: 3, unit: 'unidades', same: { g: 450, paquetes: 1 } },
  { id: 'zanahorias', name: 'Zanahorias', category: 'verduras', location: 'refrigerador', quantity: 4, unit: 'unidades', same: { g: 400, paquetes: 1 } },
  { id: 'papas', name: 'Papas', aliases: ['patatas'], category: 'verduras', location: 'despensa', quantity: 1, unit: 'kg', same: { unidades: 6, paquetes: 1 } },
  { id: 'brocoli', name: 'Brócoli', category: 'verduras', location: 'refrigerador', quantity: 1, unit: 'unidades', same: { g: 500, paquetes: 1 } },
  { id: 'arvejas', name: 'Arvejas', aliases: ['guisantes'], category: 'verduras', location: 'refrigerador', quantity: 250, unit: 'g', same: { paquetes: 1 } },
  { id: 'lechuga', name: 'Lechuga', category: 'verduras', location: 'refrigerador', quantity: 1, unit: 'unidades', same: { g: 300, paquetes: 1 } },
  { id: 'pepino', name: 'Pepino', category: 'verduras', location: 'refrigerador', quantity: 2, unit: 'unidades', same: { g: 500, paquetes: 1 } },
  { id: 'espinaca', name: 'Espinaca', category: 'verduras', location: 'refrigerador', quantity: 1, unit: 'paquetes' },
  { id: 'menestra', name: 'Arroz con menestra', category: 'preparados', location: 'refrigerador', quantity: 2, unit: 'porciones', same: { g: 700, unidades: 2 } },
  { id: 'jugo', name: 'Jugo', aliases: ['agua', 'gaseosa', 'bebida'], category: 'bebidas', location: 'despensa', quantity: 1, unit: 'l' },
  { id: 'cafe', name: 'Café', aliases: ['te'], category: 'bebidas', location: 'despensa', quantity: 1, unit: 'paquetes' },
];

export const PRODUCT_BY_ID = Object.fromEntries(PRODUCTS.map((product) => [product.id, product])) as Record<ProductId, Product>;

/**
 * Days until the first review invitation of a purchase. They are only a starting
 * point for the reminder (editable by the user), never a conservation time.
 */
export const FIRST_REVIEW_DAYS: Record<FoodCategory, number> = {
  carnes: 1,
  preparados: 1,
  frutas: 3,
  verduras: 3,
  lacteos: 3,
  otros: 7,
  bebidas: 7,
  granos: 15,
};

/** Words of household products that never go to the food inventory. */
export const NON_FOOD_WORDS: readonly string[] = [
  'detergente', 'jabon', 'cloro', 'papel', 'servilletas', 'esponja', 'shampoo', 'champu', 'desinfectante', 'dental',
  'suavizante', 'lavavajilla', 'escoba', 'trapeador', 'basura', 'pilas', 'foco', 'aluminio', 'velas', 'fosforos',
];
