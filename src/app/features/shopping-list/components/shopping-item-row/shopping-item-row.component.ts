import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ShoppingItemView } from '@core/models';
import { IconComponent } from '@shared/components';

@Component({
  selector: 'app-shopping-item-row',
  imports: [IconComponent],
  templateUrl: './shopping-item-row.component.html',
  styleUrl: './shopping-item-row.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShoppingItemRowComponent {
  readonly item = input.required<ShoppingItemView>();
  readonly toggled = output<string>();
  readonly removed = output<string>();
}
