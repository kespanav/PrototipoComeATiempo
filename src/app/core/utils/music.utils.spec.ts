import { MUSIC_TRACKS } from '@core/data/music-tracks';
import { clampVolume, downloadUrl, filterTracks, formatTime, stepTrack } from './music.utils';

describe('music utils', () => {
  it('formats seconds as minutes', () => {
    expect(formatTime(75)).toBe('1:15');
    expect(formatTime(Number.NaN)).toBe('0:00');
  });

  it('finds songs by mood or tag, without accents or capitals', () => {
    expect(filterTracks(MUSIC_TRACKS, 'TRANQUILA').map(({ id }) => id)).toEqual(['sopa-a-fuego-lento']);
    expect(filterTracks(MUSIC_TRACKS, 'energia').map(({ id }) => id)).toEqual(['mercado-fresco']);
    expect(filterTracks(MUSIC_TRACKS, '  ')).toHaveLength(MUSIC_TRACKS.length);
  });

  it('keeps the volume between 0 and 1 without odd decimals', () => {
    expect(clampVolume(0.1 + 0.2)).toBe(0.3);
    expect(clampVolume(1.2)).toBe(1);
    expect(clampVolume(-0.1)).toBe(0);
  });

  it('goes around the list when skipping', () => {
    const last = MUSIC_TRACKS[MUSIC_TRACKS.length - 1];
    expect(stepTrack(MUSIC_TRACKS, last.id, 1)?.id).toBe(MUSIC_TRACKS[0].id);
    expect(stepTrack(MUSIC_TRACKS, MUSIC_TRACKS[0].id, -1)?.id).toBe(last.id);
    expect(stepTrack(MUSIC_TRACKS, null, 1)?.id).toBe(MUSIC_TRACKS[0].id);
  });

  it('asks Supabase to download the file instead of opening it', () => {
    const track = { ...MUSIC_TRACKS[0], url: 'https://x.supabase.co/storage/v1/object/public/music/a.mp3' };
    expect(downloadUrl(track)).toContain('?download=manana-en-la-cocina.mp3');
    expect(downloadUrl(MUSIC_TRACKS[0])).toBe('music/manana-en-la-cocina.mp3');
  });
});
