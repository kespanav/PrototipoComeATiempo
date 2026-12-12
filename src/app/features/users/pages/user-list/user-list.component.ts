import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AccountView } from '@core/models';
import { UserAdminService } from '@core/services/user-admin.service';
import { ConfirmDialogComponent, IconComponent, ModalSheetComponent, PageHeaderComponent, StatCardComponent } from '@shared/components';
import { PasswordFormComponent } from '../../components/password-form/password-form.component';
import { UserCardComponent } from '../../components/user-card/user-card.component';
import { ConfirmableAction, UserAction, confirmText } from '../../utils/user-actions.utils';

@Component({
  selector: 'app-user-list',
  imports: [
    RouterLink,
    PageHeaderComponent,
    StatCardComponent,
    IconComponent,
    ModalSheetComponent,
    ConfirmDialogComponent,
    UserCardComponent,
    PasswordFormComponent,
  ],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserListComponent {
  private readonly admin = inject(UserAdminService);

  protected readonly users = this.admin.users;
  protected readonly count = computed(() => {
    const withStatus = (status: AccountView['status']): number => this.users().filter((user) => user.status === status).length;
    return { online: withStatus('online'), leftOpen: withStatus('left-open'), blocked: withStatus('blocked') };
  });
  protected readonly passwordFor = signal<AccountView | null>(null);
  protected readonly pending = signal<{ action: ConfirmableAction; user: AccountView } | null>(null);
  protected readonly confirm = computed(() => {
    const pending = this.pending();
    return pending ? confirmText(pending.action, pending.user) : null;
  });

  protected start(action: UserAction, user: AccountView): void {
    if (action === 'password') this.passwordFor.set(user);
    else this.pending.set({ action, user });
  }

  protected savePassword(password: string): void {
    const user = this.passwordFor();
    this.passwordFor.set(null);
    if (user) void this.admin.setPassword(user, password);
  }

  protected run(): void {
    const pending = this.pending();
    this.pending.set(null);
    if (!pending) return;
    const { action, user } = pending;
    if (action === 'close') this.admin.closeSessions(user);
    else if (action === 'remove') this.admin.remove(user);
    else this.admin.setBlocked(user, action === 'block');
  }
}
