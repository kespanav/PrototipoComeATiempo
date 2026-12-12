import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { ToastService } from '@core/services/toast.service';
import { MIN_PASSWORD_LENGTH } from '@core/utils/password.utils';
import { PageHeaderComponent, PasswordFieldComponent } from '@shared/components';

/** Everyone can change their own password. */
@Component({
  selector: 'app-change-password',
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent, PasswordFieldComponent],
  templateUrl: './change-password.component.html',
  styles: `.form { display: flex; flex-direction: column; gap: var(--space-4); max-width: 560px; }`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangePasswordComponent {
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly minLength = MIN_PASSWORD_LENGTH;
  protected readonly wrong = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    current: ['', Validators.required],
    next: ['', [Validators.required, Validators.minLength(MIN_PASSWORD_LENGTH)]],
  });

  protected async submit(): Promise<void> {
    if (this.form.invalid) return this.form.markAllAsTouched();
    const { current, next } = this.form.getRawValue();
    const changed = await this.auth.changeMyPassword(current, next);
    this.wrong.set(!changed);
    if (!changed) return;
    this.toast.success('Cambiamos tu contraseña.');
    void this.router.navigateByUrl('/ajustes');
  }
}
