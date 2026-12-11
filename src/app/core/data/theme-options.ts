import { ThemeMode, ThemeOption, ThemePalette, ThemeSettings } from '@core/models';

/** Default look: light mode with the original green. */
export const DEFAULT_THEME: ThemeSettings = { mode: 'light', palette: 'green' };

export const THEME_MODES: readonly ThemeOption<ThemeMode>[] = [
  { id: 'light', label: 'Claro', icon: 'light_mode' },
  { id: 'dark', label: 'Oscuro', icon: 'dark_mode' },
];

export const THEME_PALETTES: readonly ThemeOption<ThemePalette>[] = [
  { id: 'green', label: 'Verde' },
  { id: 'blue', label: 'Azul' },
  { id: 'yellow', label: 'Amarillo' },
  { id: 'purple', label: 'Morado' },
  { id: 'pink', label: 'Rosa' },
  { id: 'teal', label: 'Turquesa' },
];
