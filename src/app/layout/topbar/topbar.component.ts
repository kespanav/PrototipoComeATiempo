import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrentUser } from '@core/services/current-user.service';
import { IconComponent, SearchBarComponent } from '@shared/components';
import { EqualizerBarsComponent } from '../music-panel/equalizer-bars/equalizer-bars.component';

@Component({
  selector: 'app-topbar',
  imports: [RouterLink, IconComponent, SearchBarComponent, EqualizerBarsComponent],
  templateUrl: './topbar.component.html',
  styleUrl: './topbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TopbarComponent {
  readonly title = input('');
  readonly user = input.required<CurrentUser>();
  /** Search and reminders, only for the people of the household. */
  readonly showHousehold = input(true);
  readonly notificationCount = input(0);
  readonly menuOpen = input(false);
  readonly darkMode = input(false);
  readonly musicPlaying = input(false);
  readonly musicOpen = input(false);
  readonly menuToggle = output<void>();
  readonly themeToggle = output<void>();
  readonly musicToggle = output<void>();
  readonly loggedOut = output<void>();
  readonly searched = output<string>();
}
