import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FoodKind } from '@core/utils/food-kind.utils';
import { IconComponent } from '@shared/components';

/** Chooses between bought products and prepared meals (inventory and form). */
@Component({
  selector: 'app-kind-switch',
  imports: [IconComponent],
  templateUrl: './kind-switch.component.html',
  styleUrl: './kind-switch.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KindSwitchComponent {
  readonly kind = input.required<FoodKind>();
  readonly label = input('Elegir inventario');
  /** Shows how many foods each one has. */
  readonly counts = input<Record<FoodKind, number>>();
  readonly kindChange = output<FoodKind>();

  protected readonly options: readonly { value: FoodKind; label: string; hint: string; icon: string }[] = [
    { value: 'productos', label: 'Productos', hint: 'Lo que compras', icon: 'shopping_basket' },
    { value: 'preparadas', label: 'Comidas preparadas', hint: 'Lo que ya cocinaste', icon: 'skillet' },
  ];
}
