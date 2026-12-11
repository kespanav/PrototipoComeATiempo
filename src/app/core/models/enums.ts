export type StorageLocation = 'refrigerador' | 'congelador' | 'despensa';
export type FoodCategory =
  | 'frutas'
  | 'verduras'
  | 'carnes'
  | 'lacteos'
  | 'granos'
  | 'preparados'
  | 'bebidas'
  | 'otros';
export type DateType = 'compra' | 'preparacion' | 'apertura';
export type ReviewStatus = 'nuevo' | 'al-dia' | 'revision-proxima' | 'pendiente-revision';
export type WasteReason =
  | 'mal-olor-o-aspecto'
  | 'olvidado'
  | 'se-preparo-de-mas'
  | 'mal-almacenado'
  | 'otro';
export type TipCategory = 'higiene' | 'refrigeracion' | 'congelacion' | 'contaminacion-cruzada' | 'sobras';
export type MealType = 'desayuno' | 'almuerzo' | 'cena';
export type FoodUnit = 'unidades' | 'g' | 'kg' | 'ml' | 'l' | 'porciones' | 'paquetes';

/** Monday = 0 … Sunday = 6. */
export type WeekDay = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export const STORAGE_LOCATIONS: readonly StorageLocation[] = ['refrigerador', 'congelador', 'despensa'];
export const FOOD_CATEGORIES: readonly FoodCategory[] = [
  'frutas',
  'verduras',
  'carnes',
  'lacteos',
  'granos',
  'preparados',
  'bebidas',
  'otros',
];
export const DATE_TYPES: readonly DateType[] = ['compra', 'preparacion', 'apertura'];
export const REVIEW_STATUSES: readonly ReviewStatus[] = [
  'nuevo',
  'al-dia',
  'revision-proxima',
  'pendiente-revision',
];
export const WASTE_REASONS: readonly WasteReason[] = [
  'mal-olor-o-aspecto',
  'olvidado',
  'se-preparo-de-mas',
  'mal-almacenado',
  'otro',
];
export const TIP_CATEGORIES: readonly TipCategory[] = [
  'higiene',
  'refrigeracion',
  'congelacion',
  'contaminacion-cruzada',
  'sobras',
];
export const MEAL_TYPES: readonly MealType[] = ['desayuno', 'almuerzo', 'cena'];
export const FOOD_UNITS: readonly FoodUnit[] = ['unidades', 'g', 'kg', 'ml', 'l', 'porciones', 'paquetes'];
export const WEEK_DAYS: readonly WeekDay[] = [0, 1, 2, 3, 4, 5, 6];
