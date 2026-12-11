import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LOCATION_ICONS, LOCATION_LABELS } from '@core/data/labels';
import { REVIEW_STATUSES } from '@core/models';
import { LocationTotal } from '@core/utils/review-status.utils';
import { IconComponent, StatusBadgeComponent } from '@shared/components';

@Component({
  selector: 'app-location-summary',
  imports: [RouterLink, IconComponent, StatusBadgeComponent],
  templateUrl: './location-summary.component.html',
  styleUrl: './location-summary.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LocationSummaryComponent {
  readonly totals = input.required<LocationTotal[]>();
  protected readonly labels = LOCATION_LABELS;
  protected readonly icons = LOCATION_ICONS;
  protected readonly statuses = REVIEW_STATUSES;
}
