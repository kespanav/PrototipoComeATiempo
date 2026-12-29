import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ChatIngredient, ChatIngredientView, ChatRecipe } from '@core/models';
import { formatQuantity } from '@core/utils/quantity.utils';
import { IconComponent } from '@shared/components';

@Component({
  selector: 'app-recipe-chat-answer',
  imports: [IconComponent],
  templateUrl: './recipe-chat-answer.component.html',
  styleUrl: './recipe-chat-answer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecipeChatAnswerComponent {
  readonly recipe = input.required<ChatRecipe>();
  readonly stock = input.required<readonly ChatIngredientView[]>();
  readonly purchaseRequested = output<readonly ChatIngredient[]>();
  protected readonly purchasable = computed(() => this.stock().filter((item) => item.purchaseState === 'add' || item.purchaseState === 'update').map((item) => item.ingredient));
  protected readonly missing = computed(() => this.stock().filter((item) => item.shortage > 0).length);
  protected readonly reviewed = computed(() => this.stock().filter((item) => item.state === 'review').length);
  protected readonly unknown = computed(() => this.stock().filter((item) => item.state === 'unknown').length);
  protected readonly rows = computed(() => this.stock().map((item) => {
    const quantity = (value: number) => formatQuantity(value, item.ingredient.unit);
    const details = [
      item.current > 0 ? `Registrado: ${quantity(item.current)}` : '',
      item.pendingReview > 0 ? `Por revisar: ${quantity(item.pendingReview)}` : '',
      item.shortage > 0 ? `Falta: ${quantity(item.shortage)}` : '',
      item.state === 'unknown' ? 'No se pueden comparar las unidades registradas.' : '',
      item.state === 'review' ? 'Revisa antes de usar; comprueba cantidades.' : '',
    ].filter(Boolean);
    return { ...item, required: quantity(item.ingredient.quantity), details, status: {
      available: 'En inventario', partial: 'Cantidad insuficiente', missing: 'No registrado',
      review: 'Por revisar', unknown: 'Comprobar cantidad',
    }[item.state] };
  }));
}
