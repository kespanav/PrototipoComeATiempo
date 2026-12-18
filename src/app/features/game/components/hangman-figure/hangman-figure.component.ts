import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** The figure of the hangman: one more part appears with each mistake. */
@Component({
  selector: 'app-hangman-figure',
  templateUrl: './hangman-figure.component.html',
  styleUrl: './hangman-figure.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HangmanFigureComponent {
  readonly mistakes = input.required<number>();
  readonly result = input<'won' | 'lost' | undefined>();
}
