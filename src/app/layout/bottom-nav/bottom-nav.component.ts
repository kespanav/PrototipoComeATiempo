import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Role } from '@core/models';
import { IconComponent } from '@shared/components';
import { NavBadge, NavItem, bottomNavFor } from '../navigation.config';

@Component({
  selector: 'app-bottom-nav',
  imports: [RouterLink, IconComponent],
  templateUrl: './bottom-nav.component.html',
  styleUrl: './bottom-nav.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BottomNavComponent {
  readonly activeRoute = input<string | null>(null);
  readonly role = input.required<Role>();
  readonly badges = input<Partial<Record<NavBadge, number>>>({});

  protected readonly items = computed(() => bottomNavFor(this.role()));

  protected badgeOf(item: NavItem): number {
    return item.badge ? (this.badges()[item.badge] ?? 0) : 0;
  }
}
