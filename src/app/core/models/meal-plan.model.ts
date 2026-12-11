import { MealType, WeekDay } from './enums';

export interface MealPlanEntry {
  id: string;
  day: WeekDay;
  mealType: MealType;
  description: string;
  foodIds: string[];
}
