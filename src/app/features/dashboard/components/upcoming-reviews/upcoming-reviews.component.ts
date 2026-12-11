import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FoodView } from '@core/utils/food-view.utils';
import { EmptyStateComponent, IconComponent, StatusBadgeComponent } from '@shared/components';

@Component({
  selector: 'app-upcoming-reviews',
  imports: [RouterLink, IconComponent, StatusBadgeComponent, EmptyStateComponent],
  templateUrl: './upcoming-reviews.component.html',
  styleUrl: './upcoming-reviews.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UpcomingReviewsComponent {
  readonly foods = input.required<FoodView[]>();
  readonly reviewed = output<string>();
}
