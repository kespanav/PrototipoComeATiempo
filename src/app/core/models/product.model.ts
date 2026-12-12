import { FoodCategory, FoodUnit, StorageLocation } from './enums';

export type ProductId =
  | 'leche' | 'leche-sin-lactosa' | 'yogur' | 'queso' | 'huevos'
  | 'frutillas' | 'manzanas' | 'platanos' | 'naranjas' | 'limones'
  | 'avena' | 'pan' | 'arroz' | 'arroz-integral' | 'lentejas' | 'frejoles'
  | 'carne' | 'pollo' | 'pescado' | 'atun'
  | 'tomates' | 'cebolla' | 'zanahorias' | 'papas' | 'brocoli' | 'arvejas' | 'lechuga' | 'pepino' | 'espinaca'
  | 'menestra' | 'jugo' | 'cafe' | 'azucar' | 'aceite' | 'fideos';

/** Known product: lets the app match recipes, inventory and shopping list by name. */
export interface Product {
  id: ProductId;
  name: string;
  /** Other names people use for it. */
  aliases?: readonly string[];
  category: FoodCategory;
  location: StorageLocation;
  /** Usual amount to buy. */
  quantity: number;
  unit: FoodUnit;
  /** Approximate amounts in other units equal to `quantity` + `unit`, to convert recipe measures. */
  same?: Partial<Record<FoodUnit, number>>;
}
