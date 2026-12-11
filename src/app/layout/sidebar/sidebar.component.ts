import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Role } from '@core/models';
import { IconComponent } from '@shared/components';
import { NAV_SECTIONS, NavBadge, NavItem, itemsOfSection } from '../navigation.config';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, IconComponent],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  readonly activeRoute = input<string | null>(null);
  readonly compact = input(false);
  readonly role = input.required<Role>();
  readonly badges = input<Partial<Record<NavBadge, number>>>({});
  readonly householdName = input('');
  readonly memberCount = input(0);
  readonly itemSelected = output<void>();

  protected readonly sections = NAV_SECTIONS.map((section) => ({ ...section, items: itemsOfSection(section.id) }));

  protected isLocked(item: NavItem): boolean {
    return !!item.roles && !item.roles.includes(this.role());
  }

  protected isReadOnly(item: NavItem): boolean {
    return !!item.readOnlyFor?.includes(this.role());
  }

  protected badgeOf(item: NavItem): number {
    return item.badge ? (this.badges()[item.badge] ?? 0) : 0;
  }
}
