import { Directive, TemplateRef, ViewContainerRef, effect, inject, input } from '@angular/core';
import { Permission } from '@core/models';
import { RoleService } from '@core/services/role.service';

/** Renders its template only if the current role has the permission: `*appHasPermission="'family:manage'"`. */
@Directive({ selector: '[appHasPermission]' })
export class HasPermissionDirective {
  readonly appHasPermission = input.required<Permission>();

  private readonly role = inject(RoleService);
  private readonly template = inject(TemplateRef<unknown>);
  private readonly container = inject(ViewContainerRef);
  private rendered = false;

  constructor() {
    effect(() => {
      this.role.currentRole();
      const allowed = this.role.can(this.appHasPermission());
      if (allowed && !this.rendered) this.container.createEmbeddedView(this.template);
      if (!allowed && this.rendered) this.container.clear();
      this.rendered = allowed;
    });
  }
}
