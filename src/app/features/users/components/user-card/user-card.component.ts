import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AccountView } from '@core/models';
import { formatDateTime } from '@core/utils/date.utils';
import { initialsOf } from '@core/utils/text.utils';
import { LabelPipe } from '@shared/pipes/label.pipe';
import { IconComponent } from '@shared/components';
import { UserAction } from '../../utils/user-actions.utils';
import { AccountStatusComponent } from '../account-status/account-status.component';

@Component({
  selector: 'app-user-card',
  imports: [RouterLink, IconComponent, LabelPipe, AccountStatusComponent],
  templateUrl: './user-card.component.html',
  styleUrl: './user-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserCardComponent {
  readonly user = input.required<AccountView>();
  readonly action = output<UserAction>();

  protected readonly initials = computed(() => initialsOf(this.user().name));
  protected readonly cameIn = computed(() => {
    const last = this.user().lastAccess;
    return last ? formatDateTime(new Date(last.startedAt)) : 'Todavía no ha entrado';
  });
  protected readonly left = computed(() => {
    const last = this.user().lastAccess;
    if (!last) return '—';
    return last.endedAt ? formatDateTime(new Date(last.endedAt)) : 'Sesión abierta';
  });
}
