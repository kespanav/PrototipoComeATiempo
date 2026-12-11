import { Injectable, computed, inject } from '@angular/core';
import { firstName, initialsOf } from '@core/utils/text.utils';
import { RoleService } from './role.service';
import { UiPreferencesService } from './ui-preferences.service';

export interface CurrentUser {
  memberId: string;
  name: string;
  firstName: string;
  initials: string;
  title: string;
  avatarColor: string;
}

/** The demo user of the current role, with the visible name chosen in Settings. */
@Injectable({ providedIn: 'root' })
export class CurrentUserService {
  private readonly role = inject(RoleService);
  private readonly preferences = inject(UiPreferencesService);

  readonly user = computed<CurrentUser>(() => {
    const demo = this.role.demoUser();
    const name = this.preferences.current().displayName || demo.name;
    return { ...demo, name, firstName: firstName(name), initials: initialsOf(name) };
  });
}
