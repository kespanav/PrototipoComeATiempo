import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MusicTrack } from '@core/models';
import { downloadUrl, formatTime } from '@core/utils/music.utils';
import { IconComponent } from '@shared/components';
import { EqualizerBarsComponent } from '../equalizer-bars/equalizer-bars.component';

/** Songs found: tap one to play it, or download it. */
@Component({
  selector: 'app-track-list',
  imports: [IconComponent, EqualizerBarsComponent],
  templateUrl: './track-list.component.html',
  styleUrl: './track-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackListComponent {
  readonly tracks = input.required<MusicTrack[]>();
  readonly currentId = input<string | null>(null);
  readonly playing = input(false);
  readonly picked = output<MusicTrack>();
  protected readonly formatTime = formatTime;
  protected readonly downloadUrl = downloadUrl;
}
