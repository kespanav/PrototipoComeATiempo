import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { fromDateInput, startOfDay } from '@core/utils/date.utils';

/** Rejects texts made only of spaces. */
export const notBlank: ValidatorFn = (control: AbstractControl<string>): ValidationErrors | null =>
  control.value && control.value.trim().length === 0 ? { whitespace: true } : null;

/** The registered date (purchase/preparation/opening) cannot be in the future. */
export const notInFuture: ValidatorFn = (control: AbstractControl<string>): ValidationErrors | null => {
  if (!control.value) return null;
  return new Date(control.value).getTime() > Date.now() + 60_000 ? { futureDate: true } : null;
};

/** The review date cannot be before the day of the registered date (reads the sibling `date`). */
export const reviewNotBeforeDate: ValidatorFn = (control: AbstractControl<string>): ValidationErrors | null => {
  const date = control.parent?.get('date')?.value as string | undefined;
  if (!control.value || !date) return null;
  return fromDateInput(control.value).getTime() < startOfDay(new Date(date)).getTime() ? { reviewBeforeDate: true } : null;
};
