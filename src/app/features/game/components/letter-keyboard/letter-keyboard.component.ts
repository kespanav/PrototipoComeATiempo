import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ALPHABET, normalizeLetter } from '@core/utils/hangman.utils';

type KeyState = 'hit' | 'miss' | 'free';

/** On-screen letters. Used letters turn green (in the word) or orange (not in the word). */
@Component({
  selector: 'app-letter-keyboard',
  templateUrl: './letter-keyboard.component.html',
  styleUrl: './letter-keyboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LetterKeyboardComponent {
  readonly answer = input.required<string>();
  readonly guessed = input.required<readonly string[]>();
  readonly disabled = input(false);
  readonly picked = output<string>();

  protected readonly keys = computed(() => {
    const inWord = new Set([...this.answer()].map(normalizeLetter));
    return ALPHABET.map((letter) => {
      const state: KeyState = !this.guessed().includes(letter) ? 'free' : inWord.has(letter) ? 'hit' : 'miss';
      return { letter, state };
    });
  });

  protected label(letter: string, state: KeyState): string {
    if (state === 'hit') return `${letter}, está en la palabra`;
    if (state === 'miss') return `${letter}, no está en la palabra`;
    return `Probar la letra ${letter}`;
  }
}
