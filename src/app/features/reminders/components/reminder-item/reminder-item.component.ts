import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '@shared/components';
import { ReminderRow } from '../../utils/reminder-groups.utils';

@Component({
  selector: 'app-reminder-item',
  imports: [RouterLink, IconComponent],
  templateUrl: './reminder-item.component.html',
  styleUrl: './reminder-item.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReminderItemComponent {
  readonly row = input.required<ReminderRow>();
  readonly reviewed = output<string>();
  readonly postponed = output<string>();
  readonly removed = output<string>();
}
