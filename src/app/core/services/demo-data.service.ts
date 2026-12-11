import { Injectable, inject } from '@angular/core';
import { FoodService } from './food.service';
import { HouseholdService } from './household.service';
import { MealPlanService } from './meal-plan.service';
import { ReminderService } from './reminder.service';
import { ShoppingListService } from './shopping-list.service';
import { UiPreferencesService } from './ui-preferences.service';
import { WasteService } from './waste.service';

/** Restores every repository to its demo data. */
@Injectable({ providedIn: 'root' })
export class DemoDataService {
  private readonly repositories = [
    inject(FoodService),
    inject(ReminderService),
    inject(ShoppingListService),
    inject(MealPlanService),
    inject(WasteService),
    inject(HouseholdService),
  ];
  private readonly preferences = inject(UiPreferencesService);

  resetAll(): void {
    this.repositories.forEach((repository) => repository.reset());
    this.preferences.reset();
  }
}
