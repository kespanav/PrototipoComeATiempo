import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { MIN_PASSWORD_LENGTH } from '@core/utils/password.utils';
import { PasswordFieldComponent } from '@shared/components';

/** The administrator assigns a new password to someone. */
@Component({
  selector: 'app-password-form',
  imports: [PasswordFieldComponent],
  templateUrl: './password-form.component.html',
  styles: `.form { display: flex; flex-direction: column; gap: var(--space-4); }`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PasswordFormComponent {
  readonly userName = input.required<string>();
  readonly saved = output<string>();
  readonly cancelled = output<void>();

  protected readonly minLength = MIN_PASSWORD_LENGTH;
  protected readonly password = inject(NonNullableFormBuilder).control('', [Validators.required, Validators.minLength(MIN_PASSWORD_LENGTH)]);

  protected submit(event: Event): void {
    event.preventDefault();
    if (this.password.invalid) this.password.markAsTouched();
    else this.saved.emit(this.password.value);
  }
}
