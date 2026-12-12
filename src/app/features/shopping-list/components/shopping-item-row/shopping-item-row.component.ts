import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ShoppingItemView } from '@core/models';
import { IconComponent } from '@shared/components';

@Component({
  selector: 'app-shopping-item-row',
  imports: [RouterLink, IconComponent],
  templateUrl: './shopping-item-row.component.html',
  styleUrl: './shopping-item-row.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShoppingItemRowComponent {
  readonly item = input.required<ShoppingItemView>();
  /** The food was registered by someone else, so this user cannot undo the purchase. */
  readonly locked = input(false);
  readonly toggled = output<string>();
  readonly removed = output<string>();
}
