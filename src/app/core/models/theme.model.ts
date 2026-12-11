export type ThemeMode = 'light' | 'dark';

/** Main color of the interface; the CSS values live in `src/styles/_themes.scss`. */
export type ThemePalette = 'green' | 'blue' | 'yellow' | 'purple' | 'pink' | 'teal';

export interface ThemeSettings {
  mode: ThemeMode;
  palette: ThemePalette;
}

export interface ThemeOption<T extends string> {
  id: T;
  label: string;
  icon?: string;
}
