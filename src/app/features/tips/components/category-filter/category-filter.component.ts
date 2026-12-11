import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TIP_CATEGORY_LABELS } from '@core/data/labels';
import { TIP_CATEGORIES, TipCategory } from '@core/models';

@Component({
  selector: 'app-category-filter',
  templateUrl: './category-filter.component.html',
  styleUrl: './category-filter.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryFilterComponent {
  readonly selected = input<TipCategory | null>(null);
  readonly selectedChange = output<TipCategory | null>();

  protected readonly options: readonly { value: TipCategory | null; label: string }[] = [
    { value: null, label: 'Todos' },
    ...TIP_CATEGORIES.map((value) => ({ value, label: TIP_CATEGORY_LABELS[value] })),
  ];
}
