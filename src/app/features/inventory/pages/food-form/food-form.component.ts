import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CATEGORY_LABELS, DATE_TYPE_LABELS, LOCATION_ICONS, LOCATION_LABELS, LOCATION_TIP_CATEGORY, UNIT_LABELS } from '@core/data/labels';
import { DATE_TYPES, FOOD_CATEGORIES, FOOD_UNITS, STORAGE_LOCATIONS } from '@core/models';
import { FoodActionsService } from '@core/services/food-actions.service';
import { FoodService } from '@core/services/food.service';
import { ToastService } from '@core/services/toast.service';
import { FoodKind, defaultsOfKind, kindOf, routeOfKind, toFoodKind } from '@core/utils/food-kind.utils';
import { FormFieldErrorComponent, IconComponent, PageHeaderComponent, SafetyDisclaimerComponent } from '@shared/components';
import { KindSwitchComponent } from '../../components/kind-switch/kind-switch.component';
import { PhotoPickerComponent } from '../../components/photo-picker/photo-picker.component';
import { buildFoodForm, patchFoodForm, toFoodDraft } from '../../utils/food-form.factory';

/** Create (`/inventario/nuevo`) and edit (`/inventario/:id/editar`) a food. */
@Component({
  selector: 'app-food-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    PageHeaderComponent,
    SafetyDisclaimerComponent,
    FormFieldErrorComponent,
    IconComponent,
    KindSwitchComponent,
    PhotoPickerComponent,
  ],
  templateUrl: './food-form.component.html',
  styleUrl: './food-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FoodFormComponent implements OnInit {
  private readonly foods = inject(FoodService);
  private readonly actions = inject(FoodActionsService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  /** Route param (only when editing). */
  readonly id = input<string>();
  /** Query param with the inventory the person was looking at. */
  readonly tipo = input<FoodKind, unknown>('productos', { transform: toFoodKind });

  protected readonly form = buildFoodForm(inject(NonNullableFormBuilder));
  protected readonly isEdit = computed(() => !!this.id());
  protected readonly kind = signal<FoodKind>('productos');
  protected readonly prepared = computed(() => this.kind() === 'preparadas');
  protected readonly listRoute = computed(() => routeOfKind(this.kind()));
  /** Prepared meals do not ask for category nor type of date: both are known. */
  protected readonly options = {
    categories: FOOD_CATEGORIES.filter((value) => value !== 'preparados').map((value) => ({ value, label: CATEGORY_LABELS[value] })),
    units: FOOD_UNITS.map((value) => ({ value, label: UNIT_LABELS[value] })),
    dateTypes: DATE_TYPES.filter((value) => value !== 'preparacion').map((value) => ({ value, label: DATE_TYPE_LABELS[value] })),
    locations: STORAGE_LOCATIONS.map((value) => ({ value, label: LOCATION_LABELS[value], icon: LOCATION_ICONS[value] })),
  };

  protected readonly location = toSignal(this.form.controls.location.valueChanges, {
    initialValue: this.form.controls.location.value,
  });
  protected readonly photo = toSignal(this.form.controls.photoUrl.valueChanges, { initialValue: '' });
  protected readonly guideCategory = computed(() => LOCATION_TIP_CATEGORY[this.location()]);
  protected readonly guideLabel = computed(() => LOCATION_LABELS[this.location()].toLowerCase());

  ngOnInit(): void {
    const id = this.id();
    const food = id ? this.foods.getById(id) : undefined;
    if (id && !food) {
      this.toast.show('No encontramos ese alimento.', 'warning');
      void this.router.navigateByUrl('/inventario');
      return;
    }
    if (food) {
      patchFoodForm(this.form, food);
      this.kind.set(kindOf(food));
    } else {
      this.setKind(this.tipo());
    }
    const subscription = this.form.controls.date.valueChanges.subscribe(() =>
      this.form.controls.reviewDate.updateValueAndValidity(),
    );
    const categorySubscription = this.form.controls.category.valueChanges.subscribe((category) => {
      if (category === 'frutas' && !this.isEdit()) this.form.controls.unit.setValue('unidades');
    });
    this.destroyRef.onDestroy(() => { subscription.unsubscribe(); categorySubscription.unsubscribe(); });
  }

  protected setKind(kind: FoodKind): void {
    if (this.isEdit() && kind === this.kind()) return;
    this.kind.set(kind);
    this.form.patchValue(defaultsOfKind(kind, this.form.controls.category.value));
  }

  protected setPhoto(dataUrl: string): void {
    this.form.controls.photoUrl.setValue(dataUrl);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.show('Revisa los campos marcados para poder guardar.', 'warning');
      return;
    }
    const draft = toFoodDraft(this.form);
    const withReminder = this.form.controls.createReminder.value;
    const id = this.id();
    const saved = id ? this.actions.edit(id, draft, withReminder) : this.actions.add(draft, withReminder);
    if (saved) void this.router.navigate(['/inventario', saved.id]);
  }
}
