import { ChangeDetectionStrategy, Component, computed, effect, input, signal } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { firstErrorMessage } from '@shared/utils/form-errors.utils';

/** Shows the first validation message of a control once it was touched. */
@Component({
  selector: 'app-form-field-error',
  template: `@if (message(); as text) {<p class="error" [id]="errorId()" role="alert">{{ text }}</p>}`,
  styleUrl: './form-field-error.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormFieldErrorComponent {
  readonly control = input.required<AbstractControl>();
  readonly errorId = input<string>();
  private readonly version = signal(0);

  constructor() {
    effect((onCleanup) => {
      const subscription = this.control().events.subscribe(() => this.version.update((v) => v + 1));
      onCleanup(() => subscription.unsubscribe());
    });
  }

  readonly message = computed(() => {
    this.version();
    const control = this.control();
    return control.touched && control.errors ? firstErrorMessage(control.errors) : null;
  });
}
