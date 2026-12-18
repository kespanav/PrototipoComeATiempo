import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { GameRound, HealthCondition } from '@core/models';
import { IconComponent } from '@shared/components';

/** After each word: the points and what the official source says, with its link. */
@Component({
  selector: 'app-round-result',
  imports: [IconComponent],
  templateUrl: './round-result.component.html',
  styleUrl: './round-result.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoundResultComponent {
  readonly round = input.required<GameRound>();
  readonly condition = input.required<HealthCondition>();
  readonly isLast = input(false);
  readonly next = output<void>();
}
