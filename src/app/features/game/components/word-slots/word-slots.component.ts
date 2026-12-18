import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { LetterCell } from '@core/utils/hangman.utils';

/** The word being guessed: one box per letter; found letters pop in. */
@Component({
  selector: 'app-word-slots',
  templateUrl: './word-slots.component.html',
  styleUrl: './word-slots.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WordSlotsComponent {
  readonly cells = input.required<LetterCell[]>();
  protected readonly spoken = computed(() =>
    this.cells().map((cell) => (cell.shown ? cell.letter : 'vacío')).join(', '),
  );
}
