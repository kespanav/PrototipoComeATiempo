import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { WASTE_REASON_LABELS } from '@core/data/labels';
import { WasteReasonTotal } from '@core/models';

/** Monthly totals by reason, drawn with plain CSS bars. */
@Component({
  selector: 'app-waste-summary',
  templateUrl: './waste-summary.component.html',
  styleUrl: './waste-summary.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WasteSummaryComponent {
  readonly totals = input.required<WasteReasonTotal[]>();
  readonly total = input(0);
  readonly monthLabel = input('');
  protected readonly labels = WASTE_REASON_LABELS;
}
