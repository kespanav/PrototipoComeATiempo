import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Three dancing bars: music is playing. Still when paused. Decorative. */
@Component({
  selector: 'app-equalizer-bars',
  template: '<span></span><span></span><span></span>',
  styleUrl: './equalizer-bars.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', '[class.moving]': 'moving()' },
})
export class EqualizerBarsComponent {
  readonly moving = input(true);
}
