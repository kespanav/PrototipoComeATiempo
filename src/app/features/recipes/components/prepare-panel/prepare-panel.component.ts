import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { formatDateTime } from '@core/utils/date.utils';
import { IconComponent } from '@shared/components';

/** "Mark as prepared" button and when the recipe was last prepared. */
@Component({
  selector: 'app-prepare-panel',
  imports: [IconComponent],
  templateUrl: './prepare-panel.component.html',
  styleUrl: './prepare-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PreparePanelComponent {
  /** ISO date of the last time; undefined when it was never prepared. */
  readonly preparedAt = input<string>();
  readonly canUndo = input(false);
  readonly prepared = output<void>();
  readonly undone = output<void>();

  protected readonly when = computed(() => {
    const date = this.preparedAt();
    return date ? formatDateTime(new Date(date)) : '';
  });
}
