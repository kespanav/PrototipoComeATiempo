import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RecipeMatch } from '@core/models';
import { formatQuantity } from '@core/utils/quantity.utils';
import { IconComponent } from '@shared/components';

@Component({
  selector: 'app-recipe-card',
  imports: [RouterLink, IconComponent],
  templateUrl: './recipe-card.component.html',
  styleUrl: './recipe-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecipeCardComponent {
  readonly match = input.required<RecipeMatch>();

  protected readonly useSoon = computed(() => this.match().useSoon.map((food) => food.name).join(', '));
  protected readonly missing = computed(() => this.match().missing.map(({ product, shortage }) => shortage ? `${product.name} (${formatQuantity(shortage.quantity, shortage.unit)})` : product.name).join(', '));
  protected readonly unknown = computed(() => this.match().ingredients.some((i) => i.quantityUnknown));
  protected readonly reviewFirst = computed(() => this.match().ingredients.some((i) => i.state === 'review-first'));
}
