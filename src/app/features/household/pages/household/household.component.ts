import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HouseholdMember, Role } from '@core/models';
import { AuthService } from '@core/services/auth.service';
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
  protected readonly householdName = inject(AuthService).householdName;

  protected readonly toRemove = signal<HouseholdMember | null>(null);
  protected readonly canManage = computed(() => {
    this.roles.currentRole();
    return this.roles.can('family:manage');
  });
  protected readonly members = computed(() => {
    const me = this.roles.demoUser().memberId;
    return this.household.items().map((member) => ({
      member,
      isCurrentUser: member.id === me,
      foodsCount: this.foods.items().filter((food) => food.addedBy === member.id).length,
    }));
  });

  protected changeRole(member: HouseholdMember, role: Role): void {
    const admins = this.household.items().filter((m) => m.role === 'administrador');
    if (role === 'integrante' && admins.length === 1 && admins[0].id === member.id) {
      this.toast.show('El hogar necesita al menos un Administrador.', 'warning');
      return;
    }
    this.household.changeRole(member.id, role);
    this.toast.success(`${member.name} ahora es ${role === 'administrador' ? 'Administrador del hogar' : 'Integrante'}.`);
  }

  protected confirmRemove(): void {
    const member = this.toRemove();
    this.toRemove.set(null);
    if (!member || !this.canManage()) return;
    this.household.remove(member.id);
    this.toast.success(`${member.name} ya no forma parte del hogar.`);
  }
}
