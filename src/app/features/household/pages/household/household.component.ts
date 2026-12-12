import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ROLE_LABELS } from '@core/data/labels';
import { HouseholdMember, HouseholdRole } from '@core/models';
import { AccountService } from '@core/services/account.service';
import { FoodService } from '@core/services/food.service';
import { HouseholdService } from '@core/services/household.service';
import { RoleService } from '@core/services/role.service';
import { ToastService } from '@core/services/toast.service';
import { HasPermissionDirective } from '@shared/directives/has-permission.directive';
import { ConfirmDialogComponent, IconComponent, PageHeaderComponent } from '@shared/components';
import { MemberCardComponent } from '../../components/member-card/member-card.component';

@Component({
  selector: 'app-household',
  imports: [RouterLink, HasPermissionDirective, PageHeaderComponent, ConfirmDialogComponent, IconComponent, MemberCardComponent],
  templateUrl: './household.component.html',
  styleUrl: './household.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HouseholdComponent {
  private readonly household = inject(HouseholdService);
  private readonly foods = inject(FoodService);
  private readonly roles = inject(RoleService);
  private readonly toast = inject(ToastService);
  private readonly accounts = inject(AccountService);
  protected readonly householdName = this.household.name;

  protected readonly toRemove = signal<HouseholdMember | null>(null);
  protected readonly canManage = computed(() => {
    this.roles.currentRole();
    return this.roles.can('family:manage');
  });
  protected readonly members = computed(() => {
    const me = this.roles.profile().memberId;
    return this.household.items().map((member) => ({
      member,
      isCurrentUser: member.id === me,
      foodsCount: this.foods.items().filter((food) => food.addedBy === member.id).length,
    }));
  });

  protected changeRole(member: HouseholdMember, role: HouseholdRole): void {
    if (this.household.changeRole(member.id, role)) this.toast.success(`${member.name} ahora es ${ROLE_LABELS[role]}.`);
    else this.toast.show('El hogar necesita al menos una persona Responsable.', 'warning');
  }

  /** Accounts belong to the administrator: the access has to be deleted there first. */
  protected askRemove(member: HouseholdMember): void {
    if (!this.accounts.ofMember(member.id)) this.toRemove.set(member);
    else this.toast.show(`${member.name} tiene una cuenta para entrar. Pide al Administrador que la elimine primero.`, 'warning');
  }

  protected confirmRemove(): void {
    const member = this.toRemove();
    this.toRemove.set(null);
    if (!member || !this.canManage()) return;
    this.household.remove(member.id);
    this.toast.success(`${member.name} ya no forma parte del hogar.`);
  }
}
