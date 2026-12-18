import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MusicTrack } from '@core/models';
import { formatTime } from '@core/utils/music.utils';
import { IconComponent } from '@shared/components';

/** The song that is playing, with play/pause, skip, position and volume. */
@Component({
  selector: 'app-now-playing',
  imports: [IconComponent],
  templateUrl: './now-playing.component.html',
  styleUrl: './now-playing.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NowPlayingComponent {
  readonly track = input<MusicTrack | null>(null);
  readonly playing = input(false);
  readonly position = input(0);
  readonly duration = input(0);
  readonly volume = input(0.5);
  readonly muted = input(false);

  readonly toggled = output<void>();
  readonly skipped = output<1 | -1>();
  readonly sought = output<number>();
  readonly volumeChanged = output<number>();
  readonly volumeStepped = output<1 | -1>();
  readonly muteToggled = output<void>();

  protected readonly time = computed(() => `${formatTime(this.position())} / ${formatTime(this.duration())}`);
  protected readonly level = computed(() => (this.muted() ? 0 : Math.round(this.volume() * 100)));
  protected readonly volumeIcon = computed(() => {
    const level = this.level();
    return level === 0 ? 'volume_off' : level < 50 ? 'volume_down' : 'volume_up';
  });

  protected valueOf(event: Event): number {
    return Number((event.target as HTMLInputElement).value);
  }
}
