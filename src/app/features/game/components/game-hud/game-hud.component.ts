import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { IconComponent } from '@shared/components';

/** Top bar of the game: word number, progress, streak and points. */
@Component({
  selector: 'app-game-hud',
  imports: [IconComponent],
  templateUrl: './game-hud.component.html',
  styleUrl: './game-hud.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameHudComponent {
  readonly index = input.required<number>();
  readonly total = input.required<number>();
  /** 0 to 100. */
  readonly progress = input.required<number>();
  readonly streak = input(0);
  readonly score = input(0);
  readonly quit = output<void>();
}
