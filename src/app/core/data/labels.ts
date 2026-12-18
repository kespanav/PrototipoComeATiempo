import {
  DateType,
  FoodCategory,
  FoodUnit,
  MealType,
  ReviewStatus,
  Role,
  StorageLocation,
  TipCategory,
  WasteReason,
} from '@core/models';

export const LOCATION_LABELS: Record<StorageLocation, string> = {
  refrigerador: 'Refrigerador',
  congelador: 'Congelador',
  despensa: 'Despensa',
};

export const LOCATION_ICONS: Record<StorageLocation, string> = {
  refrigerador: 'kitchen',
  congelador: 'ac_unit',
  despensa: 'shelves',
};

/** Where a food can be moved with one tap: from the fridge to the freezer and back. */
export const SWAP_LOCATION: Partial<Record<StorageLocation, StorageLocation>> = {
  refrigerador: 'congelador',
  congelador: 'refrigerador',
};

/** Guide category suggested for each storage place. */
export const LOCATION_TIP_CATEGORY: Record<StorageLocation, TipCategory> = {
  refrigerador: 'refrigeracion',
  congelador: 'congelacion',
  despensa: 'higiene',
};

export const CATEGORY_LABELS: Record<FoodCategory, string> = {
  frutas: 'Frutas',
  verduras: 'Verduras',
  carnes: 'Carnes y pescados',
  lacteos: 'Lácteos',
  granos: 'Granos y cereales',
  preparados: 'Comidas preparadas',
  bebidas: 'Bebidas',
  otros: 'Otros',
};

export const CATEGORY_EMOJI: Record<FoodCategory, string> = {
  frutas: '🍓',
  verduras: '🥕',
  carnes: '🍗',
  lacteos: '🥛',
  granos: '🌾',
  preparados: '🍲',
  bebidas: '🧃',
  otros: '🧺',
};

export const DATE_TYPE_LABELS: Record<DateType, string> = {
  compra: 'Compra',
  preparacion: 'Preparación',
  apertura: 'Apertura',
};

export const STATUS_LABELS: Record<ReviewStatus, string> = {
  nuevo: 'Nuevo',
  'al-dia': 'Al día',
  'revision-proxima': 'Revisión próxima',
  'pendiente-revision': 'Pendiente de revisión',
};

export const WASTE_REASON_LABELS: Record<WasteReason, string> = {
  'mal-olor-o-aspecto': 'Mal olor o aspecto',
  olvidado: 'Se nos olvidó',
  'se-preparo-de-mas': 'Se preparó de más',
  'mal-almacenado': 'Mal almacenado',
  otro: 'Otro motivo',
};

export const TIP_CATEGORY_LABELS: Record<TipCategory, string> = {
  higiene: 'Higiene',
  refrigeracion: 'Refrigeración',
  congelacion: 'Congelación',
  'contaminacion-cruzada': 'Contaminación cruzada',
  sobras: 'Sobras',
};

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  desayuno: 'Desayuno',
  almuerzo: 'Almuerzo',
  cena: 'Cena',
};

export const ROLE_LABELS: Record<Role, string> = {
  administrador: 'Administrador',
  responsable: 'Responsable del hogar',
  integrante: 'Integrante',
};

export const UNIT_LABELS: Record<FoodUnit, string> = {
  unidades: 'unidades',
  g: 'g',
  kg: 'kg',
  ml: 'ml',
  l: 'litros',
  porciones: 'porciones',
  paquetes: 'paquetes',
};

export const WEEK_DAY_LABELS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'] as const;
export const WEEK_DAY_SHORT = ['L', 'M', 'M', 'J', 'V', 'S', 'D'] as const;
