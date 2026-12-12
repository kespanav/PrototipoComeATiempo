import { FormControl, FormGroup, NonNullableFormBuilder, Validators } from '@angular/forms';
import { DateType, FoodCategory, FoodDraft, FoodItem, FoodUnit, StorageLocation } from '@core/models';
import { addDays, fromDateInput, toDateInput, toDateTimeInput } from '@core/utils/date.utils';
import { notBlank, notInFuture, reviewNotBeforeDate } from './food-form.validators';

export type FoodForm = FormGroup<{
  name: FormControl<string>;
  category: FormControl<FoodCategory>;
  quantity: FormControl<number>;
  unit: FormControl<FoodUnit>;
  dateType: FormControl<DateType>;
  date: FormControl<string>;
  location: FormControl<StorageLocation>;
  reviewDate: FormControl<string>;
  notes: FormControl<string>;
  photoUrl: FormControl<string>;
  createReminder: FormControl<boolean>;
}>;

export function buildFoodForm(fb: NonNullableFormBuilder, now = new Date()): FoodForm {
  return fb.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60), notBlank]],
    category: fb.control<FoodCategory>('preparados', Validators.required),
    quantity: [1, [Validators.required, Validators.min(0.01), Validators.max(10000)]],
    unit: fb.control<FoodUnit>('porciones', Validators.required),
    dateType: fb.control<DateType>('compra', Validators.required),
    date: [toDateTimeInput(now), [Validators.required, notInFuture]],
    location: fb.control<StorageLocation>('refrigerador', Validators.required),
    reviewDate: [toDateInput(addDays(now, 1)), [Validators.required, reviewNotBeforeDate]],
    notes: ['', Validators.maxLength(300)],
    photoUrl: [''],
    createReminder: [true],
  });
}

export function patchFoodForm(form: FoodForm, food: FoodItem): void {
  form.patchValue({
    ...food,
    date: toDateTimeInput(new Date(food.date)),
    reviewDate: toDateInput(new Date(food.reviewDate)),
    notes: food.notes ?? '',
    photoUrl: food.photoUrl ?? '',
    createReminder: true,
  });
}

export function toFoodDraft(form: FoodForm): FoodDraft {
  const value = form.getRawValue();
  return {
    name: value.name.trim(),
    category: value.category,
    quantity: Number(value.quantity),
    unit: value.unit,
    dateType: value.dateType,
    date: new Date(value.date).toISOString(),
    location: value.location,
    reviewDate: fromDateInput(value.reviewDate).toISOString(),
    notes: value.notes.trim() || undefined,
    photoUrl: value.photoUrl || undefined,
  };
}
