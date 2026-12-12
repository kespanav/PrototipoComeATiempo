import { Injectable, computed, inject } from '@angular/core';
import { ROLE_LABELS } from '@core/data/labels';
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

/** The person who is logged in, with the visible name chosen in Settings. */
@Injectable({ providedIn: 'root' })
export class CurrentUserService {
  private readonly role = inject(RoleService);
  private readonly preferences = inject(UiPreferencesService);

  readonly user = computed<CurrentUser>(() => {
    const profile = this.role.profile();
    const name = this.preferences.current().displayName || profile.name;
    return { ...profile, name, firstName: firstName(name), initials: initialsOf(name), title: ROLE_LABELS[profile.role] };
  });
}
