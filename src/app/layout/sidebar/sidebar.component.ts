import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Role } from '@core/models';
import { IconComponent } from '@shared/components';
import { NavBadge, NavItem, navSectionsFor } from '../navigation.config';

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
  /** Empty when the role does not belong to a household. */
  readonly householdName = input('');
  readonly memberCount = input(0);
  readonly itemSelected = output<void>();

  protected readonly sections = computed(() => navSectionsFor(this.role()));

  protected isReadOnly(item: NavItem): boolean {
    return !!item.readOnlyFor?.includes(this.role());
  }

  protected badgeOf(item: NavItem): number {
    return item.badge ? (this.badges()[item.badge] ?? 0) : 0;
  }
}
