import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FoodEntry, STORAGE_LOCATIONS } from '@core/models';
import { ClockService } from '@core/services/clock.service';
import { FoodActionsService } from '@core/services/food-actions.service';
import { FoodService } from '@core/services/food.service';
import { HouseholdService } from '@core/services/household.service';
import { RoleService } from '@core/services/role.service';
import { countByLocation, filterFoodEntries } from '@core/utils/food-filter.utils';
import { FOOD_KINDS, FoodKind, kindOf, routeOfKind, toFoodKind } from '@core/utils/food-kind.utils';
import { FoodView, toFoodView } from '@core/utils/food-view.utils';
import { ConfirmDialogComponent, EmptyStateComponent, IconComponent, PageHeaderComponent } from '@shared/components';
import { FoodCardComponent } from '../../components/food-card/food-card.component';
import { InventoryFiltersComponent, LocationTab, StatusFilter } from '../../components/inventory-filters/inventory-filters.component';
import { KindSwitchComponent } from '../../components/kind-switch/kind-switch.component';

@Component({
  selector: 'app-inventory-list',
  imports: [
    RouterLink,
    PageHeaderComponent,
    EmptyStateComponent,
    IconComponent,
    ConfirmDialogComponent,
    FoodCardComponent,
    InventoryFiltersComponent,
    KindSwitchComponent,
  ],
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

  /** Which of the two inventories (route data). */
  readonly tipo = input<FoodKind, unknown>('productos', { transform: toFoodKind });
  /** Query params bound by the router. */
  readonly q = input<string>();
  readonly ubicacion = input<LocationTab>();
  readonly estado = input<StatusFilter>();

  protected readonly query = linkedSignal(() => this.q() ?? '');
  protected readonly location = linkedSignal<LocationTab>(() => this.ubicacion() ?? 'todos');
  protected readonly status = linkedSignal<StatusFilter>(() => this.estado() ?? 'todos');
  protected readonly toDelete = signal<FoodView | null>(null);

  private readonly byKind = computed(() => {
    const of = (kind: FoodKind): FoodEntry[] => this.foods.entries().filter(({ item }) => kindOf(item) === kind);
    return { productos: of('productos'), preparadas: of('preparadas') };
  });
  protected readonly kindCounts = computed(() => ({ productos: this.byKind().productos.length, preparadas: this.byKind().preparadas.length }));
  protected readonly counts = computed(() => {
    const entries = this.byKind()[this.tipo()];
    const tabs: LocationTab[] = ['todos', ...STORAGE_LOCATIONS];
    return Object.fromEntries(tabs.map((tab) => [tab, countByLocation(entries, tab)])) as Record<LocationTab, number>;
  });

  protected readonly cards = computed(() => {
    const filter = { location: this.location(), status: this.status(), query: this.query() };
    const now = this.clock.now();
    return filterFoodEntries(this.byKind()[this.tipo()], filter).map((entry) => {
      const view = toFoodView(entry, now, (id) => this.household.nameOf(id));
      return { view, canDelete: this.roles.canDeleteFood(view.addedBy) };
    });
  });

  protected readonly prepared = computed(() => this.tipo() === 'preparadas');
  /** The search also looks in the other inventory, to offer going there. */
  protected readonly elsewhere = computed(() => {
    const other = FOOD_KINDS.find((kind) => kind !== this.tipo()) ?? 'productos';
    const query = this.query().trim();
    return query ? filterFoodEntries(this.byKind()[other], { location: 'todos', status: 'todos', query }).length : 0;
  });

  protected readonly hasFilters = computed(
    () => this.location() !== 'todos' || this.status() !== 'todos' || this.query().trim() !== '',
  );

  protected goTo(kind: FoodKind): void {
    void this.router.navigate([routeOfKind(kind)], { queryParams: { q: this.query().trim() || null } });
  }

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

  protected move(food: FoodView): void {
    this.actions.move(food.id);
  }

  protected discard(food: FoodView): void {
    void this.router.navigate(['/desperdicio'], { queryParams: { alimento: food.id } });
  }
}
