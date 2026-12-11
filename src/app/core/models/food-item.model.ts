import { DateType, FoodCategory, FoodUnit, ReviewStatus, StorageLocation } from './enums';

export interface FoodItem {
  id: string;
  name: string;
  category: FoodCategory;
  quantity: number;
  unit: FoodUnit;
  dateType: DateType;
  /** ISO date of purchase, preparation or opening (see dateType). */
  date: string;
  storedAt: string;
  location: StorageLocation;
  reviewDate: string;
  notes?: string;
  photoUrl?: string;
  /** HouseholdMember id. */
  addedBy: string;
  createdAt: string;
}

export type FoodDraft = Omit<FoodItem, 'id' | 'createdAt' | 'addedBy' | 'storedAt'>;

/** A food item together with its computed review status. */
export interface FoodEntry {
  item: FoodItem;
  status: ReviewStatus;
}
