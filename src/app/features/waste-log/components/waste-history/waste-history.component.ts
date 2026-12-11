import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { WasteRecord } from '@core/models';
import { EmptyStateComponent, IconComponent } from '@shared/components';
import { LabelPipe } from '@shared/pipes/label.pipe';
import { RelativeDatePipe } from '@shared/pipes/relative-date.pipe';

@Component({
  selector: 'app-waste-history',
  imports: [IconComponent, EmptyStateComponent, LabelPipe, RelativeDatePipe],
  templateUrl: './waste-history.component.html',
  styleUrl: './waste-history.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WasteHistoryComponent {
  readonly records = input.required<WasteRecord[]>();
  readonly removed = output<string>();
}
