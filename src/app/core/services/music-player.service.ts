import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { MusicTrack } from '@core/models';
import { VOLUME_STEP, clampVolume, stepTrack } from '@core/utils/music.utils';
import { AuthService } from './auth.service';
import { MusicLibraryService } from './music-library.service';
import { LocalStorageService } from './storage/local-storage.service';
import { ToastService } from './toast.service';

const VOLUME_KEY = 'music-volume';

/**
 * Background music: one audio element for the whole app, so it keeps playing between pages.
 * It never starts by itself (only after a tap) and it stops when the person leaves.
 */
@Injectable({ providedIn: 'root' })
export class MusicPlayerService {
  private readonly library = inject(MusicLibraryService);
  private readonly storage = inject(LocalStorageService);
  private readonly toast = inject(ToastService);
  private audio?: HTMLAudioElement;

  readonly panelOpen = signal(false);
  readonly currentId = signal<string | null>(null);
  readonly playing = signal(false);
  readonly volume = signal(clampVolume(this.storage.read<number>(VOLUME_KEY) ?? 0.5));
  readonly muted = signal(false);
  readonly position = signal(0);
  readonly duration = signal(0);
  readonly current = computed(() => this.library.tracks().find(({ id }) => id === this.currentId()) ?? null);

  constructor() {
    const auth = inject(AuthService);
    effect(() => {
      if (!auth.isLoggedIn()) this.stop();
    });
  }

  async play(track: MusicTrack | undefined = this.current() ?? this.library.tracks()[0]): Promise<void> {
    if (!track) return;
    const audio = this.element();
    if (this.currentId() !== track.id) {
      audio.src = track.url;
      this.currentId.set(track.id);
      this.position.set(0);
      this.duration.set(track.duration);
      this.describe(track);
    }
    try {
      await audio.play();
    } catch {
      this.toast.show('No pudimos reproducir la canción. Revisa tu conexión e inténtalo de nuevo.', 'warning');
    }
  }

  pause(): void {
    this.audio?.pause();
  }

  toggle(): void {
    if (this.playing()) this.pause();
    else void this.play();
  }

  next(): void {
    void this.play(stepTrack(this.library.tracks(), this.currentId(), 1));
  }

  /** Goes back to the start of the song, or to the previous one when it just began. */
  previous(): void {
    if (this.audio && this.position() > 3) this.seek(0);
    else void this.play(stepTrack(this.library.tracks(), this.currentId(), -1));
  }

  seek(seconds: number): void {
    if (this.audio) this.audio.currentTime = seconds;
    this.position.set(seconds);
  }

  setVolume(volume: number): void {
    const value = clampVolume(volume);
    this.volume.set(value);
    this.muted.set(value === 0);
    this.storage.write(VOLUME_KEY, value);
    this.applyVolume();
  }

  volumeUp(): void {
    this.setVolume((this.muted() ? 0 : this.volume()) + VOLUME_STEP);
  }

  volumeDown(): void {
    this.setVolume(this.volume() - VOLUME_STEP);
  }

  toggleMute(): void {
    if (this.volume() === 0) return this.setVolume(0.5);
    this.muted.update((muted) => !muted);
    this.applyVolume();
  }

  stop(): void {
    this.pause();
    this.panelOpen.set(false);
  }

  private applyVolume(): void {
    if (!this.audio) return;
    this.audio.volume = this.volume();
    this.audio.muted = this.muted();
  }

  private element(): HTMLAudioElement {
    if (this.audio) return this.audio;
    const audio = new Audio();
    audio.preload = 'auto';
    audio.addEventListener('play', () => this.playing.set(true));
    audio.addEventListener('pause', () => this.playing.set(false));
    audio.addEventListener('ended', () => this.next());
    audio.addEventListener('timeupdate', () => this.position.set(audio.currentTime));
    audio.addEventListener('loadedmetadata', () => this.duration.set(audio.duration));
    this.audio = audio;
    this.applyVolume();
    this.listenToMediaKeys();
    return audio;
  }

  /** Title on the lock screen of the phone, with its play, pause and skip buttons. */
  private describe(track: MusicTrack): void {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: 'COME A TIEMPO',
      album: track.mood,
      artwork: [{ src: 'assets/logo-icon.png', sizes: '192x192', type: 'image/png' }],
    });
  }

  private listenToMediaKeys(): void {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.setActionHandler('play', () => void this.play());
    navigator.mediaSession.setActionHandler('pause', () => this.pause());
    navigator.mediaSession.setActionHandler('nexttrack', () => this.next());
    navigator.mediaSession.setActionHandler('previoustrack', () => this.previous());
  }
}
