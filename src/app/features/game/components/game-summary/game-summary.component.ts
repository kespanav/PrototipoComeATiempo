import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { GameSummary } from '@core/services/game.service';
import { IconComponent } from '@shared/components';
import { ConfettiBurstComponent } from '../confetti-burst/confetti-burst.component';

/** End of the game: total points (counted up), words guessed and a new record, if any. */
@Component({
  selector: 'app-game-summary',
  imports: [IconComponent, ConfettiBurstComponent],
  templateUrl: './game-summary.component.html',
  styleUrl: './game-summary.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameSummaryComponent {
  readonly summary = input.required<GameSummary>();
  /** Place of this person in the ranking (1 is first). */
  readonly position = input<number>();
  readonly again = output<void>();
  readonly menu = output<void>();
}
