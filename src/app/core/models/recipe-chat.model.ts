import { FoodUnit } from './enums';

export interface ChatIngredient {
  name: string;
  quantity: number;
  unit: FoodUnit;
}

export interface ChatRecipe {
  kind: 'recipe';
  title: string;
  servings: number;
  ingredients: ChatIngredient[];
  steps: string[];
}

export type ChatReply = ChatRecipe | { kind: 'out_of_scope' };

export interface ChatTurn {
  question: string;
  reply?: ChatReply;
  error?: string;
}

export type ChatStockState = 'available' | 'missing' | 'partial' | 'review' | 'unknown';

export interface ChatIngredientStock {
  ingredient: ChatIngredient;
  state: ChatStockState;
  current: number;
  pendingReview: number;
  shortage: number;
}

export interface ChatTurnView extends ChatTurn {
  stock: ChatIngredientStock[];
}
