import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RankingRow } from '@core/models';
import { initialsOf } from '@core/utils/text.utils';
import { IconComponent } from '@shared/components';

const MEDALS = ['🥇', '🥈', '🥉'];

/** Best game of each person of the household. */
@Component({
  selector: 'app-ranking-list',
  imports: [IconComponent],
  templateUrl: './ranking-list.component.html',
  styleUrl: './ranking-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RankingListComponent {
  readonly rows = input.required<RankingRow[]>();
  /** The person who is playing, highlighted. */
  readonly me = input<string>();
  protected readonly initialsOf = initialsOf;

  protected medal(position: number): string {
    return MEDALS[position] ?? `${position + 1}.`;
  }
}
