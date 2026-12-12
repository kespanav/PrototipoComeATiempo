import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormFieldErrorComponent } from '../form-field-error/form-field-error.component';
import { IconComponent } from '../icon/icon.component';

/** Password input with a button to show what is being typed. */
@Component({
  selector: 'app-password-field',
  imports: [ReactiveFormsModule, IconComponent, FormFieldErrorComponent],
  templateUrl: './password-field.component.html',
  styleUrl: './password-field.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PasswordFieldComponent {
  readonly control = input.required<FormControl<string>>();
  readonly label = input('Contraseña');
  readonly fieldId = input('password');
  readonly hint = input('');
  readonly autocomplete = input<'current-password' | 'new-password'>('new-password');

  protected readonly visible = signal(false);
}
