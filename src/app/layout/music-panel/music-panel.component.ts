import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MusicLibraryService } from '@core/services/music-library.service';
import { MusicPlayerService } from '@core/services/music-player.service';
import { filterTracks } from '@core/utils/music.utils';
import { IconComponent, SearchBarComponent } from '@shared/components';
import { NowPlayingComponent } from './now-playing/now-playing.component';
import { TrackListComponent } from './track-list/track-list.component';

/** Floating panel of the background music, opened from the top bar. It does not block the page. */
@Component({
  selector: 'app-music-panel',
  imports: [IconComponent, SearchBarComponent, NowPlayingComponent, TrackListComponent],
  templateUrl: './music-panel.component.html',
  styleUrl: './music-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'player.panelOpen.set(false)' },
})
export class MusicPanelComponent {
  protected readonly player = inject(MusicPlayerService);
  private readonly library = inject(MusicLibraryService);

  protected readonly query = signal('');
  protected readonly tracks = computed(() => filterTracks(this.library.tracks(), this.query()));
  protected readonly total = computed(() => this.library.tracks().length);

  protected step(direction: 1 | -1): void {
    if (direction === 1) this.player.volumeUp();
    else this.player.volumeDown();
  }

  protected skip(direction: 1 | -1): void {
    if (direction === 1) this.player.next();
    else this.player.previous();
  }
}
