import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { HealthCondition } from '@core/models';
import { IconComponent } from '@shared/components';

@Component({
  selector: 'app-condition-option',
  imports: [IconComponent],
  templateUrl: './condition-option.component.html',
  styleUrl: './condition-option.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConditionOptionComponent {
  readonly condition = input.required<HealthCondition>();
  readonly selected = input(false);
  readonly toggled = output<void>();
}
