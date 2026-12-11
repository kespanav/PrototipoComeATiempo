import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LOCATION_ICONS, LOCATION_LABELS, STATUS_LABELS } from '@core/data/labels';
import { REVIEW_STATUSES, ReviewStatus, STORAGE_LOCATIONS, StorageLocation } from '@core/models';
import { IconComponent, SearchBarComponent } from '@shared/components';

export type LocationTab = StorageLocation | 'todos';
export type StatusFilter = ReviewStatus | 'todos';

@Component({
  selector: 'app-inventory-filters',
  imports: [IconComponent, SearchBarComponent],
  templateUrl: './inventory-filters.component.html',
  styleUrl: './inventory-filters.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InventoryFiltersComponent {
  readonly location = input<LocationTab>('todos');
  readonly status = input<StatusFilter>('todos');
  readonly query = input('');
  readonly counts = input.required<Record<LocationTab, number>>();
  readonly locationChange = output<LocationTab>();
  readonly statusChange = output<StatusFilter>();
  readonly queryChange = output<string>();

  protected readonly tabs: readonly { value: LocationTab; label: string; icon: string }[] = [
    { value: 'todos', label: 'Todos', icon: 'select_all' },
    ...STORAGE_LOCATIONS.map((value) => ({ value, label: LOCATION_LABELS[value], icon: LOCATION_ICONS[value] })),
  ];
  protected readonly statuses = REVIEW_STATUSES;
  protected readonly statusLabels = STATUS_LABELS;

  protected onStatus(event: Event): void {
    this.statusChange.emit((event.target as HTMLSelectElement).value as StatusFilter);
  }
}
