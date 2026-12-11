import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { IconComponent } from '@shared/components';
import { ReminderRow } from '../../utils/reminder-groups.utils';
import { ReminderItemComponent } from '../reminder-item/reminder-item.component';

@Component({
  selector: 'app-reminder-section',
  imports: [IconComponent, ReminderItemComponent],
  templateUrl: './reminder-section.component.html',
  styleUrl: './reminder-section.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReminderSectionComponent {
  readonly title = input.required<string>();
  readonly icon = input.required<string>();
  readonly tone = input<'pending' | 'soon' | 'ok' | 'muted'>('ok');
  readonly rows = input.required<ReminderRow[]>();
  readonly emptyText = input('Nada por aquí.');
  readonly reviewed = output<string>();
  readonly postponed = output<string>();
  readonly removed = output<string>();
}
