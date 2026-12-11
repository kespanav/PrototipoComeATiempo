import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormFieldErrorComponent, IconComponent } from '@shared/components';

export interface NewShoppingItem {
  name: string;
  quantity: string;
}

@Component({
  selector: 'app-add-item-form',
  imports: [ReactiveFormsModule, IconComponent, FormFieldErrorComponent],
  templateUrl: './add-item-form.component.html',
  styleUrl: './add-item-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddItemFormComponent {
  readonly added = output<NewShoppingItem>();

  protected readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(60)] }),
    quantity: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(30)] }),
  });

  protected submit(): void {
    const { name, quantity } = this.form.getRawValue();
    if (this.form.invalid || name.trim() === '') {
      this.form.markAllAsTouched();
      return;
    }
    this.added.emit({ name: name.trim(), quantity: quantity.trim() });
    this.form.reset();
  }
}
