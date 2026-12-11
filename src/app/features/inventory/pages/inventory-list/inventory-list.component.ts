import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { STORAGE_LOCATIONS } from '@core/models';
import { ClockService } from '@core/services/clock.service';
import { FoodActionsService } from '@core/services/food-actions.service';
import { FoodService } from '@core/services/food.service';
import { HouseholdService } from '@core/services/household.service';
import { RoleService } from '@core/services/role.service';
import { countByLocation, filterFoodEntries } from '@core/utils/food-filter.utils';
import { FoodView, toFoodView } from '@core/utils/food-view.utils';
import { ConfirmDialogComponent, EmptyStateComponent, IconComponent, PageHeaderComponent } from '@shared/components';
import { FoodCardComponent } from '../../components/food-card/food-card.component';
import { InventoryFiltersComponent, LocationTab, StatusFilter } from '../../components/inventory-filters/inventory-filters.component';

@Component({
  selector: 'app-inventory-list',
  imports: [RouterLink, PageHeaderComponent, EmptyStateComponent, IconComponent, ConfirmDialogComponent, FoodCardComponent, InventoryFiltersComponent],
  templateUrl: './inventory-list.component.html',
  styleUrl: './inventory-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InventoryListComponent {
  private readonly foods = inject(FoodService);
  private readonly household = inject(HouseholdService);
  private readonly roles = inject(RoleService);
  private readonly clock = inject(ClockService);
  private readonly actions = inject(FoodActionsService);
  private readonly router = inject(Router);

  /** Query params bound by the router. */
  readonly q = input<string>();
  readonly ubicacion = input<LocationTab>();
  readonly estado = input<StatusFilter>();

  protected readonly query = linkedSignal(() => this.q() ?? '');
  protected readonly location = linkedSignal<LocationTab>(() => this.ubicacion() ?? 'todos');
  protected readonly status = linkedSignal<StatusFilter>(() => this.estado() ?? 'todos');
  protected readonly toDelete = signal<FoodView | null>(null);

  protected readonly counts = computed(() => {
    const entries = this.foods.entries();
    const tabs: LocationTab[] = ['todos', ...STORAGE_LOCATIONS];
    return Object.fromEntries(tabs.map((tab) => [tab, countByLocation(entries, tab)])) as Record<LocationTab, number>;
  });

  protected readonly cards = computed(() => {
    const filter = { location: this.location(), status: this.status(), query: this.query() };
    const now = this.clock.now();
    return filterFoodEntries(this.foods.entries(), filter).map((entry) => {
      const view = toFoodView(entry, now, (id) => this.household.nameOf(id));
      return { view, canDelete: this.roles.canDeleteFood(view.addedBy) };
    });
  });

  protected readonly hasFilters = computed(
    () => this.location() !== 'todos' || this.status() !== 'todos' || this.query().trim() !== '',
  );

  protected clearFilters(): void {
    this.location.set('todos');
    this.status.set('todos');
    this.query.set('');
  }

  protected confirmDelete(): void {
    const food = this.toDelete();
    if (food) this.actions.delete(food.id);
    this.toDelete.set(null);
  }

  protected discard(food: FoodView): void {
    void this.router.navigate(['/desperdicio'], { queryParams: { alimento: food.id } });
  }
}
