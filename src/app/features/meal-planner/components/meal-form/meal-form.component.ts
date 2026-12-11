import { ChangeDetectionStrategy, Component, OnInit, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MEAL_TYPE_LABELS, WEEK_DAY_LABELS } from '@core/data/labels';
import { MEAL_TYPES, MealPlanEntry, MealType, WEEK_DAYS, WeekDay } from '@core/models';
import { FoodView } from '@core/utils/food-view.utils';
import { FormFieldErrorComponent, StatusBadgeComponent } from '@shared/components';

@Component({
  selector: 'app-meal-form',
  imports: [ReactiveFormsModule, FormFieldErrorComponent, StatusBadgeComponent],
  templateUrl: './meal-form.component.html',
  styleUrl: './meal-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MealFormComponent implements OnInit {
  readonly foods = input.required<FoodView[]>();
  readonly day = input<WeekDay>(0);
  readonly mealType = input<MealType>('almuerzo');
  readonly saved = output<Omit<MealPlanEntry, 'id'>>();
  readonly cancelled = output<void>();

  protected readonly days = WEEK_DAYS.map((value) => ({ value, label: WEEK_DAY_LABELS[value] }));
  protected readonly meals = MEAL_TYPES.map((value) => ({ value, label: MEAL_TYPE_LABELS[value] }));
  protected readonly form = new FormGroup({
    day: new FormControl<WeekDay>(0, { nonNullable: true }),
    mealType: new FormControl<MealType>('almuerzo', { nonNullable: true }),
    description: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(80)] }),
    foodIds: new FormControl<string[]>([], { nonNullable: true }),
  });

  ngOnInit(): void {
    this.form.patchValue({ day: this.day(), mealType: this.mealType() });
  }

  protected isLinked(id: string): boolean {
    return this.form.controls.foodIds.value.includes(id);
  }

  protected toggleFood(food: FoodView): void {
    const ids = this.form.controls.foodIds.value;
    this.form.controls.foodIds.setValue(ids.includes(food.id) ? ids.filter((id) => id !== food.id) : [...ids, food.id]);
    if (!this.form.controls.description.value) this.form.controls.description.setValue(food.name);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    this.saved.emit({ ...value, day: Number(value.day) as WeekDay, description: value.description.trim() });
  }
}
