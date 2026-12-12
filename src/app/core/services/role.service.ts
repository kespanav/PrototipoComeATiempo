import { Injectable, computed, inject } from '@angular/core';
import { HOME_BY_ROLE, roleHasPermission } from '@core/auth/role-permissions';
import { AccountProfile, Permission, Role } from '@core/models';
import { AuthService } from './auth.service';

const NOBODY: AccountProfile = { memberId: '', name: '', role: 'integrante', avatarColor: '' };

/** Who is using the app, their role and permission checks. */
@Injectable({ providedIn: 'root' })
export class RoleService {
  private readonly auth = inject(AuthService);

  readonly profile = computed(() => this.auth.profile() ?? NOBODY);
  readonly currentRole = computed<Role>(() => this.profile().role);
  readonly home = computed(() => HOME_BY_ROLE[this.currentRole()]);

  can(permission: Permission): boolean {
    return this.auth.isLoggedIn() && roleHasPermission(this.currentRole(), permission);
  }

  /** Members can only delete what they registered; the person in charge can delete anything. */
  canDeleteFood(addedBy: string): boolean {
    return this.can('food:delete-any') || (this.can('food:delete-own') && addedBy === this.profile().memberId);
  }
}
