import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrentUser } from '@core/services/current-user.service';
import { Role } from '@core/models';
import { IconComponent, SearchBarComponent } from '@shared/components';
import { RoleSwitcherComponent } from './components/role-switcher/role-switcher.component';

@Component({
  selector: 'app-topbar',
  imports: [RouterLink, IconComponent, SearchBarComponent, RoleSwitcherComponent],
  templateUrl: './topbar.component.html',
  styleUrl: './topbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TopbarComponent {
  readonly title = input('');
  readonly user = input.required<CurrentUser>();
  readonly role = input.required<Role>();
  readonly notificationCount = input(0);
  readonly menuOpen = input(false);
  readonly darkMode = input(false);
  readonly menuToggle = output<void>();
  readonly themeToggle = output<void>();
  readonly roleChange = output<Role>();
  readonly searched = output<string>();
}
