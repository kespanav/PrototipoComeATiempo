import { Injectable, computed, inject, signal } from '@angular/core';
import { roleHasPermission } from '@core/auth/role-permissions';
import { DEMO_USERS } from '@core/data/mock-household';
import { Permission, Role } from '@core/models';
import { LocalStorageService } from './storage/local-storage.service';

const ROLE_KEY = 'role';

/** Current role of the prototype and permission checks. */
@Injectable({ providedIn: 'root' })
export class RoleService {
  private readonly storage = inject(LocalStorageService);
  private readonly state = signal<Role>(this.storage.read<Role>(ROLE_KEY) ?? 'administrador');

  readonly currentRole = this.state.asReadonly();
  readonly demoUser = computed(() => DEMO_USERS[this.state()]);

  setRole(role: Role): void {
    this.state.set(role);
    this.storage.write(ROLE_KEY, role);
  }

  can(permission: Permission): boolean {
    return roleHasPermission(this.state(), permission);
  }

  /** Members can only delete what they registered; the administrator can delete anything. */
  canDeleteFood(addedBy: string): boolean {
    return this.can('food:delete-any') || (this.can('food:delete-own') && addedBy === this.demoUser().memberId);
  }
}
