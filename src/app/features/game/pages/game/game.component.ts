import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal } from '@angular/core';
import { GameScoreService } from '@core/services/game-score.service';
import { GameService } from '@core/services/game.service';
import { RoleService } from '@core/services/role.service';
import { MAX_MISTAKES, isGuessable } from '@core/utils/hangman.utils';
import { IconComponent, PageHeaderComponent } from '@shared/components';
import { GameHudComponent } from '../../components/game-hud/game-hud.component';
import { GameMenuComponent } from '../../components/game-menu/game-menu.component';
import { GameSummaryComponent } from '../../components/game-summary/game-summary.component';
import { HangmanFigureComponent } from '../../components/hangman-figure/hangman-figure.component';
import { LetterKeyboardComponent } from '../../components/letter-keyboard/letter-keyboard.component';
import { RankingListComponent } from '../../components/ranking-list/ranking-list.component';
import { RoundResultComponent } from '../../components/round-result/round-result.component';
import { WordSlotsComponent } from '../../components/word-slots/word-slots.component';

@Component({
  selector: 'app-game',
  imports: [
    IconComponent,
    PageHeaderComponent,
    GameHudComponent,
    GameMenuComponent,
    GameSummaryComponent,
    HangmanFigureComponent,
    LetterKeyboardComponent,
    RankingListComponent,
    RoundResultComponent,
    WordSlotsComponent,
  ],
  templateUrl: './game.component.html',
  styleUrl: './game.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown)': 'typed($event)' },
})
export class GameComponent {
  protected readonly game = inject(GameService);
  protected readonly scores = inject(GameScoreService);
  private readonly role = inject(RoleService);

  protected readonly me = computed(() => this.role.profile().memberId);
  protected readonly best = computed(() => this.scores.bestOf(this.me()));
  protected readonly topic = linkedSignal(() => this.game.topic());
  protected readonly position = computed(() => {
    const index = this.scores.ranking().findIndex(({ memberId }) => memberId === this.me());
    return index === -1 ? undefined : index + 1;
  });
  protected readonly lives = computed(() =>
    Array.from({ length: MAX_MISTAKES }, (_, index) => index < MAX_MISTAKES - this.game.mistakes()),
  );
  protected readonly progress = computed(() => {
    const done = this.game.index() + (this.game.round()?.result ? 1 : 0);
    return Math.round((done / Math.max(1, this.game.total())) * 100);
  });

  /** Letters can also be typed with the physical keyboard. */
  protected typed(event: KeyboardEvent): void {
    const round = this.game.round();
    if (!round || round.result || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key.length !== 1 || !isGuessable(event.key)) return;
    event.preventDefault();
    this.game.guess(event.key);
  }
}
