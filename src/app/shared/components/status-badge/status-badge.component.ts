import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { STATUS_LABELS } from '@core/data/labels';
import { ReviewStatus } from '@core/models';

/** Colored pill for review states only. */
@Component({
  selector: 'app-status-badge',
  template: `<span [class]="'badge ' + status()">{{ label() }}</span>`,
  styleUrl: './status-badge.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusBadgeComponent {
  readonly status = input.required<ReviewStatus>();
  readonly label = computed(() => STATUS_LABELS[this.status()]);
}
