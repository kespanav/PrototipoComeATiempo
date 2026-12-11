import { FoodItem } from './food-item.model';

export interface Reminder {
  id: string;
  foodId: string;
  title: string;
  remindAt: string;
  done: boolean;
  createdAt: string;
}

export interface ReminderView {
  reminder: Reminder;
  food?: FoodItem;
}
