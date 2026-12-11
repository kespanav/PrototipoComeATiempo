import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { WasteRecord } from '@core/models';
import { ClockService } from '@core/services/clock.service';
import { FoodActionsService } from '@core/services/food-actions.service';
import { FoodService } from '@core/services/food.service';
import { ToastService } from '@core/services/toast.service';
import { WasteService } from '@core/services/waste.service';
import { PageHeaderComponent } from '@shared/components';
import { WasteFormComponent } from '../../components/waste-form/waste-form.component';
import { WasteHistoryComponent } from '../../components/waste-history/waste-history.component';
import { WasteSummaryComponent } from '../../components/waste-summary/waste-summary.component';

@Component({
  selector: 'app-waste-log',
  imports: [PageHeaderComponent, WasteFormComponent, WasteHistoryComponent, WasteSummaryComponent],
  templateUrl: './waste-log.component.html',
  styleUrl: './waste-log.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WasteLogComponent {
  private readonly waste = inject(WasteService);
  private readonly foods = inject(FoodService);
  private readonly actions = inject(FoodActionsService);
  private readonly clock = inject(ClockService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  /** `?alimento=<id>` when coming from "Marcar como desechado". */
  readonly alimento = input<string>();

  protected readonly linkedFood = computed(() => {
    const id = this.alimento();
    return id ? this.foods.getById(id) : undefined;
  });
  protected readonly history = this.waste.history;
  protected readonly totals = this.waste.monthTotals;
  protected readonly monthCount = computed(() => this.waste.thisMonth().length);
  protected readonly monthLabel = computed(() =>
    new Intl.DateTimeFormat('es-ES', { month: 'long' }).format(this.clock.now()),
  );

  protected save(record: Omit<WasteRecord, 'id'>): void {
    this.waste.create(record);
    const food = this.linkedFood();
    if (food) {
      this.actions.delete(food.id, true);
      void this.router.navigate([], { queryParams: { alimento: null }, replaceUrl: true });
    }
    this.toast.success(`Registramos "${record.foodName}" como desechado.`);
  }

  protected cancelLink(): void {
    void this.router.navigate([], { queryParams: { alimento: null }, replaceUrl: true });
  }

  protected remove(id: string): void {
    this.waste.remove(id);
  }
}
