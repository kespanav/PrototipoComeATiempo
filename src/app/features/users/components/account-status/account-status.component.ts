import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ACCOUNT_STATUS_LABELS } from '@core/data/access-labels';
import { AccountStatus } from '@core/models';

@Component({
  selector: 'app-account-status',
  template: `<span [class]="'pill ' + status()">{{ label() }}</span>`,
  styleUrl: './account-status.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountStatusComponent {
  readonly status = input.required<AccountStatus>();
  protected readonly label = computed(() => ACCOUNT_STATUS_LABELS[this.status()]);
}
