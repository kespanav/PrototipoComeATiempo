import { DOCUMENT, Injectable, computed, effect, inject, signal } from '@angular/core';
import { DEFAULT_THEME, THEME_PALETTES } from '@core/data/theme-options';
import { ThemeMode, ThemePalette, ThemeSettings } from '@core/models';
import { LocalStorageService } from './storage/local-storage.service';

/** Storage key; index.html reads `come-a-tiempo:theme` too, to avoid a flash on load. */
const THEME_KEY = 'theme';

/**
 * Light / dark mode and main color of the interface, saved in this browser.
 * Applied as `data-theme` and `data-palette` on `<html>`; the colors come from `_themes.scss`.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly storage = inject(LocalStorageService);
  private readonly document = inject(DOCUMENT);
  private readonly state = signal<ThemeSettings>(this.load());

  readonly mode = computed(() => this.state().mode);
  readonly palette = computed(() => this.state().palette);
  readonly isDark = computed(() => this.mode() === 'dark');
  readonly isDefault = computed(
    () => this.mode() === DEFAULT_THEME.mode && this.palette() === DEFAULT_THEME.palette,
  );

  constructor() {
    effect(() => this.apply(this.state()));
  }

  toggleMode(): void {
    this.update({ mode: this.isDark() ? 'light' : 'dark' });
  }

  setMode(mode: ThemeMode): void {
    this.update({ mode });
  }

  setPalette(palette: ThemePalette): void {
    this.update({ palette });
  }

  restoreDefault(): void {
    this.update(DEFAULT_THEME);
  }

  private update(changes: Partial<ThemeSettings>): void {
    const next = { ...this.state(), ...changes };
    this.state.set(next);
    this.storage.write(THEME_KEY, next);
  }

  private apply({ mode, palette }: ThemeSettings): void {
    const root = this.document.documentElement;
    root.dataset['theme'] = mode;
    root.dataset['palette'] = palette;
    const meta = this.document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const view = this.document.defaultView;
    if (meta && view) {
      const token = mode === 'dark' ? '--color-surface' : '--color-primary';
      meta.content = view.getComputedStyle(root).getPropertyValue(token).trim() || meta.content;
    }
  }

  private load(): ThemeSettings {
    const saved = this.storage.read<Partial<ThemeSettings>>(THEME_KEY);
    const mode = saved?.mode === 'dark' ? 'dark' : 'light';
    const known = THEME_PALETTES.some((option) => option.id === saved?.palette);
    return { mode, palette: known && saved?.palette ? saved.palette : DEFAULT_THEME.palette };
  }
}
