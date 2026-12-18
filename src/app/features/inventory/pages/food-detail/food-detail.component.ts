import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LOCATION_TIP_CATEGORY } from '@core/data/labels';
import { ClockService } from '@core/services/clock.service';
import { FoodActionsService } from '@core/services/food-actions.service';
import { FoodService } from '@core/services/food.service';
import { HouseholdService } from '@core/services/household.service';
import { ReminderService } from '@core/services/reminder.service';
import { RoleService } from '@core/services/role.service';
import { formatDateTime, formatLongDate } from '@core/utils/date.utils';
import { kindOf, routeOfKind } from '@core/utils/food-kind.utils';
import { toFoodView } from '@core/utils/food-view.utils';
import { LabelPipe } from '@shared/pipes/label.pipe';
import { RelativeDatePipe } from '@shared/pipes/relative-date.pipe';
import {
  ConfirmDialogComponent,
  EmptyStateComponent,
  IconComponent,
  PageHeaderComponent,
  SafetyDisclaimerComponent,
  StatusBadgeComponent,
} from '@shared/components';

@Component({
  selector: 'app-food-detail',
  imports: [
    RouterLink,
    LabelPipe,
    RelativeDatePipe,
    PageHeaderComponent,
    EmptyStateComponent,
    IconComponent,
    StatusBadgeComponent,
    SafetyDisclaimerComponent,
    ConfirmDialogComponent,
  ],
  templateUrl: './food-detail.component.html',
  styleUrl: './food-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FoodDetailComponent {
  private readonly foods = inject(FoodService);
  private readonly reminderService = inject(ReminderService);
  private readonly household = inject(HouseholdService);
  private readonly roles = inject(RoleService);
  private readonly clock = inject(ClockService);
  private readonly actions = inject(FoodActionsService);
  private readonly router = inject(Router);

  readonly id = input.required<string>();

  protected readonly confirmOpen = signal(false);
  protected readonly entry = computed(() => this.foods.getEntry(this.id()));
  protected readonly view = computed(() => {
    const entry = this.entry();
    return entry ? toFoodView(entry, this.clock.now(), (id) => this.household.nameOf(id)) : undefined;
  });
  protected readonly reminders = computed(() =>
    [...this.reminderService.forFood(this.id())].sort((a, b) => b.remindAt.localeCompare(a.remindAt)),
  );
  protected readonly canDelete = computed(() => {
    const entry = this.entry();
    return !!entry && this.roles.canDeleteFood(entry.item.addedBy);
  });
  protected readonly guideCategory = computed(() => {
    const entry = this.entry();
    return entry ? LOCATION_TIP_CATEGORY[entry.item.location] : null;
  });
  /** The inventory this food belongs to. */
  protected readonly listRoute = computed(() => {
    const entry = this.entry();
    return entry ? routeOfKind(kindOf(entry.item)) : '/inventario';
  });
  protected readonly now = this.clock.now;

  protected longDate(iso: string): string {
    return formatLongDate(new Date(iso));
  }

  protected dateTime(iso: string): string {
    return formatDateTime(new Date(iso));
  }

  protected markReviewed(): void {
    this.actions.markReviewed(this.id());
  }

  protected move(): void {
    this.actions.move(this.id());
  }

  protected discard(): void {
    void this.router.navigate(['/desperdicio'], { queryParams: { alimento: this.id() } });
  }

  protected confirmDelete(): void {
    this.confirmOpen.set(false);
    const route = this.listRoute();
    this.actions.delete(this.id());
    void this.router.navigateByUrl(route);
  }
}
