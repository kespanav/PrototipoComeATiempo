import { MusicTrack } from '@core/models';
import { normalizeText } from './text.utils';

export const VOLUME_STEP = 0.1;

/** 75 → "1:15". */
export function formatTime(seconds: number): string {
  const total = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** Search by title, mood, description or tag; accents and capitals do not matter. */
export function filterTracks(tracks: readonly MusicTrack[], query: string): MusicTrack[] {
  const words = normalizeText(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [...tracks];
  return tracks.filter((track) => {
    const text = normalizeText([track.title, track.mood, track.description, ...track.tags].join(' '));
    return words.every((word) => text.includes(word));
  });
}

/** Keeps the volume between 0 and 1, rounded to the step, so 0.1 + 0.2 does not become 0.30000000000000004. */
export function clampVolume(volume: number): number {
  return Math.round(Math.min(1, Math.max(0, volume)) * 100) / 100;
}

/** Next (or previous) track, going around the list. */
export function stepTrack(tracks: readonly MusicTrack[], currentId: string | null, delta: number): MusicTrack | undefined {
  if (tracks.length === 0) return undefined;
  const index = tracks.findIndex(({ id }) => id === currentId);
  return tracks[(((index === -1 ? 0 : index + delta) % tracks.length) + tracks.length) % tracks.length];
}

/** Link that downloads the file; Supabase Storage sends it as an attachment with `?download=`. */
export function downloadUrl(track: MusicTrack): string {
  return /^https?:/.test(track.url) ? `${track.url}?download=${encodeURIComponent(track.id)}.mp3` : track.url;
}
