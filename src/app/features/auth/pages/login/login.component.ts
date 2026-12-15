import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CLOSED_SESSION_MESSAGES, LOGIN_ERROR_MESSAGES } from '@core/data/access-labels';
import { DEMO_PASSWORD, createMockAccounts, demoProfiles } from '@core/data/mock-accounts';
import { AccountService } from '@core/services/account.service';
import { AuthService } from '@core/services/auth.service';
import { SupabaseService } from '@core/services/storage/supabase.service';
import { LabelPipe } from '@shared/pipes/label.pipe';
import { FormFieldErrorComponent, IconComponent, PasswordFieldComponent } from '@shared/components';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, FormFieldErrorComponent, IconComponent, PasswordFieldComponent, LabelPipe],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly accounts = inject(AccountService);
  private readonly router = inject(Router);
  /** With Supabase the data is shared by every device; without it, it stays in this browser. */
  protected readonly online = inject(SupabaseService).enabled;

  protected readonly form = inject(NonNullableFormBuilder).group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  /** Explains why the administrator's action brought the person here. */
  protected readonly notice = computed(() => {
    const reason = this.auth.closedReason();
    return reason ? CLOSED_SESSION_MESSAGES[reason] : '';
  });
  /** One demo account per role; without Supabase, only while it keeps its original password. */
  protected readonly demoAccounts = computed(() => {
    const original = new Map(createMockAccounts().map(({ id, password }) => [id, password?.hash]));
    const usable = this.accounts.items().filter(({ id, password }) => original.get(id) === password?.hash);
    const rows = this.online ? demoProfiles() : usable.map((account) => ({ username: account.username, ...this.accounts.profileOf(account) }));
    return rows.filter((row, index) => rows.findIndex(({ role }) => role === row.role) === index);
  });

  protected enterAs(username: string): void {
    this.form.setValue({ username, password: DEMO_PASSWORD });
    void this.submit();
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    const { username, password } = this.form.getRawValue();
    const result = await this.auth.login(username, password);
    this.busy.set(false);
    if (result === 'ok') void this.router.navigateByUrl('/');
    else this.error.set(LOGIN_ERROR_MESSAGES[result]);
  }
}
