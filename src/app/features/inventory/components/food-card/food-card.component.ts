import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FoodView } from '@core/utils/food-view.utils';
import { IconComponent, StatusBadgeComponent } from '@shared/components';

@Component({
  selector: 'app-food-card',
  imports: [RouterLink, IconComponent, StatusBadgeComponent],
  templateUrl: './food-card.component.html',
  styleUrl: './food-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FoodCardComponent {
  readonly food = input.required<FoodView>();
  readonly canDelete = input(false);
  readonly deleted = output<FoodView>();
  readonly discarded = output<FoodView>();
  readonly moved = output<FoodView>();
}
