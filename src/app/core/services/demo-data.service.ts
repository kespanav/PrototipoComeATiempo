import { Injectable, inject } from '@angular/core';
import { AccessLogService } from './access-log.service';
import { AccountService } from './account.service';
import { FoodService } from './food.service';
import { HealthProfileService } from './health-profile.service';
import { HouseholdService } from './household.service';
import { MealPlanService } from './meal-plan.service';
import { RecipePreparationService } from './recipe-preparation.service';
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
    inject(RecipePreparationService),
    inject(AccountService),
    // Last one: it also ends the current session.
    inject(AccessLogService),
  ];
  private readonly preferences = inject(UiPreferencesService);
  private readonly health = inject(HealthProfileService);

  resetAll(): void {
    this.repositories.forEach((repository) => repository.reset());
    this.preferences.reset();
    this.health.reset();
  }
}
