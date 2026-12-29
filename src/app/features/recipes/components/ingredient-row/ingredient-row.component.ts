import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATEGORY_EMOJI } from '@core/data/labels';
import { IngredientMatch } from '@core/models';
import { reviewHint } from '@core/utils/review-status.utils';
import { displayFoodQuantity } from '@core/utils/fruit-quantity.utils';
import { formatQuantity } from '@core/utils/quantity.utils';
import { IconComponent } from '@shared/components';

/** Ingredient of a recipe and whether it is at home, pending of review or missing. */
@Component({
  selector: 'app-ingredient-row',
  imports: [RouterLink, IconComponent],
  templateUrl: './ingredient-row.component.html',
  styleUrl: './ingredient-row.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IngredientRowComponent {
  readonly ingredient = input.required<IngredientMatch>();
  readonly now = input.required<Date>();
  readonly onShoppingList = input(false);
  readonly added = output<void>();

  protected readonly emoji = computed(() => CATEGORY_EMOJI[this.ingredient().product.category]);
  protected readonly shortage = computed(() => {
    const shortage = this.ingredient().shortage;
    return shortage ? formatQuantity(shortage.quantity, shortage.unit) : '';
  });
  protected readonly atHome = computed(() => {
    const food = this.ingredient().food;
    if (!food) return '';
    const display = displayFoodQuantity(food);
    return `En casa: ${food.name}, ${display.approximate ? 'aprox. ' : ''}${formatQuantity(display.quantity, display.unit)}. ${reviewHint(food.reviewDate, this.now())}.`;
  });
}
