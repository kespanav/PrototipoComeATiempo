import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Pieces of paper falling once, to celebrate a record. Decorative. */
@Component({
  selector: 'app-confetti-burst',
  template: `@for (piece of pieces; track piece) {<span [style.--i]="piece"></span>}`,
  styleUrl: './confetti-burst.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
})
export class ConfettiBurstComponent {
  protected readonly pieces = Array.from({ length: 14 }, (_, index) => index);
}
