import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { HEALTH_CONDITIONS } from '@core/data/health-conditions';
import { GameTopic } from '@core/models';
import { HINT_COST, MAX_MISTAKES } from '@core/utils/hangman.utils';
import { IconComponent } from '@shared/components';

/** Choosing the topic and the rules, before playing. */
@Component({
  selector: 'app-game-menu',
  imports: [IconComponent],
  templateUrl: './game-menu.component.html',
  styleUrl: './game-menu.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameMenuComponent {
  readonly best = input(0);
  readonly topic = model<GameTopic>('todas');
  readonly started = output<GameTopic>();

  protected readonly topics: readonly { id: GameTopic; name: string; icon: string }[] = [
    { id: 'todas', name: 'Todos los temas', icon: 'shuffle' },
    ...HEALTH_CONDITIONS.map(({ id, name, icon }) => ({ id, name, icon })),
  ];
  protected readonly maxMistakes = MAX_MISTAKES;
  protected readonly hintCost = HINT_COST;
}
