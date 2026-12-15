import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HOUSEHOLD_ROLES, ROLES, Role } from '@core/models';
import { AccountService } from '@core/services/account.service';
import { UserAdminService } from '@core/services/user-admin.service';
import { MIN_PASSWORD_LENGTH, canHashPasswords } from '@core/utils/password.utils';
import { EmptyStateComponent, FormFieldErrorComponent, IconComponent, PageHeaderComponent, PasswordFieldComponent } from '@shared/components';
import { LabelPipe } from '@shared/pipes/label.pipe';

const NO_ONE_IN_CHARGE = 'El hogar necesita al menos una persona Responsable.';

/** Creates an account, or edits the one in the URL. Passwords are changed from the list. */
@Component({
  selector: 'app-user-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    LabelPipe,
    PageHeaderComponent,
    EmptyStateComponent,
    FormFieldErrorComponent,
    PasswordFieldComponent,
    IconComponent,
  ],
  templateUrl: './user-form.component.html',
  styles: `.form { display: flex; flex-direction: column; gap: var(--space-4); max-width: 560px; }`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserFormComponent {
  readonly id = input<string>();

  private readonly accounts = inject(AccountService);
  private readonly admin = inject(UserAdminService);
  private readonly router = inject(Router);

  protected readonly minLength = MIN_PASSWORD_LENGTH;
  protected readonly members = this.admin.membersWithoutAccount;
  protected readonly error = signal('');
  protected readonly account = computed(() => this.accounts.items().find(({ id }) => id === this.id()));
  /** The administrator is not part of the household, so that role cannot be exchanged for the others. */
  protected readonly roles = computed<readonly Role[]>(() => {
    if (!this.id()) return ROLES;
    return this.account()?.memberId ? HOUSEHOLD_ROLES : ['administrador'];
  });
  protected readonly form = inject(NonNullableFormBuilder).group({
    memberId: [''],
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(40)]],
    username: ['', [Validators.required, Validators.pattern(/^[a-zA-Z0-9._-]{3,20}$/), (control: AbstractControl<string>) => this.checkFree(control)]],
    role: ['integrante' as Role],
    password: ['', [Validators.required, Validators.minLength(MIN_PASSWORD_LENGTH)]],
  });
  protected readonly role = toSignal(this.form.controls.role.valueChanges, { initialValue: 'integrante' as Role });

  constructor() {
    effect(() => {
      if (!this.id()) return;
      this.form.controls.password.disable();
      untracked(() => {
        const account = this.account();
        if (!account) return;
        const { name, role } = this.accounts.profileOf(account);
        this.form.patchValue({ name, role, username: account.username });
      });
    });
  }

  /** Fills in the data of a family member who did not have an account. */
  protected chooseMember(): void {
    const member = this.members().find(({ id }) => id === this.form.controls.memberId.value);
    this.form.patchValue(member ? { name: member.name, role: member.role } : { name: '' });
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid) return this.form.markAllAsTouched();
    if (!this.id() && !canHashPasswords()) return this.error.set('Para crear contraseñas abre la app con https o en localhost.');
    const { password, ...draft } = this.form.getRawValue();
    const account = this.account();
    const saved = await (account ? this.admin.edit(account, draft) : this.admin.create(draft, password));
    if (saved) void this.router.navigateByUrl('/usuarios');
    else if (saved === false) this.error.set(NO_ONE_IN_CHARGE);
  }

  private checkFree(control: AbstractControl<string>): { usernameTaken: true } | null {
    return this.accounts.isUsernameTaken(control.value, untracked(this.id)) ? { usernameTaken: true } : null;
  }
}
