import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ROLE_LABELS } from '@core/data/labels';
import { Role } from '@core/models';
import { RoleService } from '@core/services/role.service';
import { ToastService } from '@core/services/toast.service';

/** Reads `data: { roles: Role[] }` from the route and blocks other roles. */
export const roleGuard: CanActivateFn = (route) => {
  const allowed = (route.data['roles'] as Role[] | undefined) ?? [];
  const roles = inject(RoleService);
  const role = roles.currentRole();
  if (allowed.length === 0 || allowed.includes(role)) return true;

  inject(ToastService).show(`Esta página es solo para: ${allowed.map((r) => ROLE_LABELS[r]).join(', ')}.`, 'warning');
  return inject(Router).createUrlTree([roles.home()]);
};
