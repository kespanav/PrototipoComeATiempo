import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '@shared/components';
import { NAV_ITEMS, NavBadge, NavItem } from '../navigation.config';

@Component({
  selector: 'app-bottom-nav',
  imports: [RouterLink, IconComponent],
  templateUrl: './bottom-nav.component.html',
  styleUrl: './bottom-nav.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BottomNavComponent {
  readonly activeRoute = input<string | null>(null);
  readonly badges = input<Partial<Record<NavBadge, number>>>({});

  protected readonly items = NAV_ITEMS.filter((item) => item.showInBottomNav);

  protected badgeOf(item: NavItem): number {
    return item.badge ? (this.badges()[item.badge] ?? 0) : 0;
  }
}
