import { Injectable, inject, signal } from '@angular/core';
import { MUSIC_TRACKS } from '@core/data/music-tracks';
import { MusicTrack } from '@core/models';
import { SupabaseService } from './storage/supabase.service';

interface TrackRow {
  id: string;
  data: Omit<MusicTrack, 'id'>;
}

/**
 * Songs of the background music. Without Supabase, the ones that come with the app.
 * With Supabase, the `music_tracks` table (files in the public `music` bucket), so songs can be added
 * without publishing the app again. If the table cannot be read or is empty, the app keeps its own.
 */
@Injectable({ providedIn: 'root' })
export class MusicLibraryService {
  private readonly supabase = inject(SupabaseService);
  private readonly state = signal<readonly MusicTrack[]>(MUSIC_TRACKS);

  readonly tracks = this.state.asReadonly();

  async connect(): Promise<void> {
    if (!this.supabase.enabled) return;
    const { data, error } = await this.supabase.client.from('music_tracks').select('id, data').order('position');
    const rows = (data ?? []) as TrackRow[];
    if (!error && rows.length > 0) this.state.set(rows.map(({ id, data: track }) => ({ ...track, id })));
  }

  disconnect(): void {
    this.state.set(MUSIC_TRACKS);
  }
}
