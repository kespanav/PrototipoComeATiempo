import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ClockService } from '@core/services/clock.service';
import { CurrentUserService } from '@core/services/current-user.service';
import { FoodActionsService } from '@core/services/food-actions.service';
import { FoodService } from '@core/services/food.service';
import { HouseholdService } from '@core/services/household.service';
import { RecipeService } from '@core/services/recipe.service';
import { ReminderService } from '@core/services/reminder.service';
import { TipService } from '@core/services/tip.service';
import { UiPreferencesService } from '@core/services/ui-preferences.service';
import { formatLongDate } from '@core/utils/date.utils';
import { byAttention, toFoodView } from '@core/utils/food-view.utils';
import { IconComponent, SafetyDisclaimerComponent, StatCardComponent } from '@shared/components';
import { LocationSummaryComponent } from '../../components/location-summary/location-summary.component';
import { QuickActionsComponent } from '../../components/quick-actions/quick-actions.component';
import { RecipeHighlightComponent } from '../../components/recipe-highlight/recipe-highlight.component';
import { TipOfTheDayComponent } from '../../components/tip-of-the-day/tip-of-the-day.component';
import { UpcomingReviewsComponent } from '../../components/upcoming-reviews/upcoming-reviews.component';

@Component({
  selector: 'app-dashboard',
  imports: [
    IconComponent,
    SafetyDisclaimerComponent,
    StatCardComponent,
    QuickActionsComponent,
    RecipeHighlightComponent,
    UpcomingReviewsComponent,
    TipOfTheDayComponent,
    LocationSummaryComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  private readonly foods = inject(FoodService);
  private readonly household = inject(HouseholdService);
  private readonly clock = inject(ClockService);
  private readonly preferences = inject(UiPreferencesService);
  private readonly actions = inject(FoodActionsService);
  protected readonly user = inject(CurrentUserService).user;
  protected readonly remindersDue = inject(ReminderService).dueCount;
  protected readonly tip = inject(TipService).tipOfTheDay;
  protected readonly recipe = inject(RecipeService).highlight;

  protected readonly stats = this.foods.stats;
  protected readonly locationTotals = this.foods.locationTotals;
  protected readonly today = computed(() => formatLongDate(this.clock.now()));

  /** Closest reviews (fewer in simple mode). */
  protected readonly upcoming = computed(() => {
    const limit = this.preferences.simpleMode() ? 3 : 5;
    const now = this.clock.now();
    return [...this.foods.entries()]
      .sort(byAttention)
      .slice(0, limit)
      .map((entry) => toFoodView(entry, now, (id) => this.household.nameOf(id)));
  });

  protected markReviewed(foodId: string): void {
    this.actions.markReviewed(foodId);
  }
}
