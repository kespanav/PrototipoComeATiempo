import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ROLE_LABELS } from '@core/data/labels';
import { HOUSEHOLD_ROLES, HouseholdMember, HouseholdRole } from '@core/models';
import { initialsOf } from '@core/utils/text.utils';
import { IconComponent } from '@shared/components';

@Component({
  selector: 'app-member-card',
  imports: [IconComponent],
  templateUrl: './member-card.component.html',
  styleUrl: './member-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberCardComponent {
  readonly member = input.required<HouseholdMember>();
  readonly foodsCount = input(0);
  readonly canManage = input(false);
  /** The demo user currently using the app (cannot be removed). */
  readonly isCurrentUser = input(false);
  readonly roleChange = output<HouseholdRole>();
  readonly removed = output<HouseholdMember>();

  protected readonly initials = computed(() => initialsOf(this.member().name));
  protected readonly roleLabels = ROLE_LABELS;
  protected readonly roles = HOUSEHOLD_ROLES;

  protected onRole(event: Event): void {
    this.roleChange.emit((event.target as HTMLSelectElement).value as HouseholdRole);
  }
}
