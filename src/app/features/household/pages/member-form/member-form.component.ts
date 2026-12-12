import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ROLE_LABELS } from '@core/data/labels';
import { HOUSEHOLD_ROLES, HouseholdRole } from '@core/models';
import { HouseholdService } from '@core/services/household.service';
import { ToastService } from '@core/services/toast.service';
import { FormFieldErrorComponent, IconComponent, PageHeaderComponent } from '@shared/components';

/** Only reachable by the person in charge of the household (roleGuard). */
@Component({
  selector: 'app-member-form',
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent, FormFieldErrorComponent, IconComponent],
  templateUrl: './member-form.component.html',
  styleUrl: './member-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberFormComponent {
  private readonly household = inject(HouseholdService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly roles = HOUSEHOLD_ROLES.map((value) => ({ value, label: ROLE_LABELS[value] }));
  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(40)]],
    role: ['integrante' as HouseholdRole, Validators.required],
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { name, role } = this.form.getRawValue();
    this.household.addMember(name, role);
    this.toast.success(`Agregamos a ${name.trim()} al hogar.`);
    void this.router.navigateByUrl('/familia');
  }
}
