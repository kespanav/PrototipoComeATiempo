import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from '@core/services/theme.service';
import { ToastService } from '@core/services/toast.service';
import { UiPreferencesService } from '@core/services/ui-preferences.service';
import { ToastContainerComponent } from '@shared/components';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastContainerComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  protected readonly toast = inject(ToastService);
  /** Instantiated here so simple mode and the theme are applied on start. */
  private readonly preferences = inject(UiPreferencesService);
  private readonly theme = inject(ThemeService);
}
