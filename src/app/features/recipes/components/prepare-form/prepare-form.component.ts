import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, output, signal } from '@angular/core';
import { CATEGORY_EMOJI } from '@core/data/labels';
import { ConsumptionLine, Preparation, STORAGE_LOCATIONS, StorageLocation } from '@core/models';
import { remainingAfter, roundQuantity } from '@core/utils/consumption.utils';
import { displayFoodQuantity, fruitCountFactor } from '@core/utils/fruit-quantity.utils';
import { formatQuantity } from '@core/utils/quantity.utils';
import { LabelPipe } from '@shared/pipes/label.pipe';

/** Confirms how much of each food was used before taking it out of the inventory. */
@Component({
  selector: 'app-prepare-form',
  imports: [LabelPipe],
  templateUrl: './prepare-form.component.html',
  styleUrl: './prepare-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrepareFormComponent {
  readonly lines = input.required<readonly ConsumptionLine[]>();
  /** Ingredients that are not in the inventory. */
  readonly missing = input('');
  readonly confirmed = output<Preparation>();
  readonly cancelled = output<void>();

  private readonly amounts = linkedSignal(() => this.lines().map(({ food, quantity }) => {
    const factor = fruitCountFactor(food);
    if (quantity === null) return null;
    return factor === null ? quantity : Math.min(Math.round(quantity * factor), Math.floor(food.quantity * factor + 0.000001));
  }));

  protected readonly rows = computed(() =>
    this.lines().map(({ food, reviewFirst }, index) => {
      const used = this.amounts()[index];
      const display = displayFoodQuantity(food);
      const factor = fruitCountFactor(food);
      const max = display.approximate ? Math.floor(food.quantity * (factor ?? 1) + 0.000001) : display.quantity;
      const valid = used !== null && used >= 0 && used <= max &&
        (display.unit !== 'unidades' || food.category !== 'frutas' || Number.isInteger(used));
      const rest = valid ? remainingAfter(display.quantity, used) : 0;
      return {
        food,
        unit: display.unit,
        max,
        wholeFruit: food.category === 'frutas' && display.unit === 'unidades',
        actualUsed: used === null ? 0 : factor === null ? used : Math.min(food.quantity, roundQuantity(used / factor)),
        approximate: display.approximate,
        reviewFirst,
        used,
        valid,
        emoji: CATEGORY_EMOJI[food.category],
        stock: `${display.approximate ? 'aprox. ' : ''}${formatQuantity(display.quantity, display.unit)}`,
        result: rest > 0 ? `Te quedará: ${display.approximate ? 'aprox. ' : ''}${formatQuantity(rest, display.unit)}` : 'Se termina y sale del inventario',
      };
    }),
  );
  /** Part that was kept, for the inventory of prepared meals. */
  protected readonly keeps = signal(false);
  protected readonly portions = signal(1);
  protected readonly location = signal<StorageLocation>('refrigerador');
  protected readonly locations = STORAGE_LOCATIONS;
  protected readonly portionsValid = computed(() => !this.keeps() || (this.portions() > 0 && this.portions() <= 100));
  protected readonly valid = computed(() => this.portionsValid() && this.rows().every((row) => row.valid));
  protected readonly hasReviewFirst = computed(() => this.lines().some((line) => line.reviewFirst));

  protected change(index: number, event: Event): void {
    const value = (event.target as HTMLInputElement).valueAsNumber;
    this.amounts.update((amounts) => amounts.map((amount, i) => (i === index ? (Number.isNaN(value) ? null : value) : amount)));
  }

  protected chooseLocation(event: Event): void {
    this.location.set((event.target as HTMLSelectElement).value as StorageLocation);
  }

  protected submit(event: Event): void {
    event.preventDefault();
    if (!this.valid()) return;
    this.confirmed.emit({
      uses: this.rows().map(({ food, actualUsed }) => ({ foodId: food.id, quantity: actualUsed })),
      leftover: this.keeps() ? { portions: this.portions(), location: this.location() } : undefined,
    });
  }
}
