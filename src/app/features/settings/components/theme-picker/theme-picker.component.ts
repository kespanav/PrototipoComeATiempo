import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { THEME_MODES, THEME_PALETTES } from '@core/data/theme-options';
import { ThemeMode, ThemePalette } from '@core/models';
import { IconComponent } from '@shared/components';

/** Light / dark mode and main color choice (presentational). */
@Component({
  selector: 'app-theme-picker',
  imports: [IconComponent],
  templateUrl: './theme-picker.component.html',
  styleUrl: './theme-picker.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemePickerComponent {
  readonly mode = input.required<ThemeMode>();
  readonly palette = input.required<ThemePalette>();
  readonly isDefault = input(true);
  readonly modeChange = output<ThemeMode>();
  readonly paletteChange = output<ThemePalette>();
  readonly restore = output<void>();

  protected readonly modes = THEME_MODES;
  protected readonly palettes = THEME_PALETTES;
}
