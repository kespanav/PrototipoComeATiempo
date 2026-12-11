import { ChangeDetectionStrategy, Component, OnInit, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { WASTE_REASON_LABELS } from '@core/data/labels';
import { WASTE_REASONS, WasteReason, WasteRecord } from '@core/models';
import { fromDateInput, toDateInput } from '@core/utils/date.utils';
import { FormFieldErrorComponent, IconComponent } from '@shared/components';

@Component({
  selector: 'app-waste-form',
  imports: [ReactiveFormsModule, FormFieldErrorComponent, IconComponent],
  templateUrl: './waste-form.component.html',
  styleUrl: './waste-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WasteFormComponent implements OnInit {
  /** Prefilled name when coming from "Marcar como desechado". */
  readonly initialName = input('');
  readonly linkedToFood = input(false);
  readonly submitted = output<Omit<WasteRecord, 'id'>>();
  readonly cancelled = output<void>();

  protected readonly reasons = WASTE_REASONS.map((value) => ({ value, label: WASTE_REASON_LABELS[value] }));
  protected readonly maxDate = toDateInput(new Date());
  protected readonly form = new FormGroup({
    foodName: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(60)] }),
    reason: new FormControl<WasteReason>('olvidado', { nonNullable: true, validators: Validators.required }),
    date: new FormControl(toDateInput(new Date()), { nonNullable: true, validators: Validators.required }),
    notes: new FormControl('', { nonNullable: true, validators: Validators.maxLength(200) }),
  });

  ngOnInit(): void {
    if (this.initialName()) this.form.controls.foodName.setValue(this.initialName());
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    this.submitted.emit({
      foodName: value.foodName.trim(),
      reason: value.reason,
      date: fromDateInput(value.date).toISOString(),
      notes: value.notes.trim() || undefined,
    });
    this.form.reset({ reason: 'olvidado', date: toDateInput(new Date()) });
  }
}
