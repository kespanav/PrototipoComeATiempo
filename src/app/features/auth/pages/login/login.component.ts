import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DEFAULT_HOUSEHOLD_NAME, DEMO_USERS } from '@core/data/mock-household';
import { AuthService } from '@core/services/auth.service';
import { RoleService } from '@core/services/role.service';
import { UiPreferencesService } from '@core/services/ui-preferences.service';
import { FormFieldErrorComponent, IconComponent } from '@shared/components';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, FormFieldErrorComponent, IconComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly roles = inject(RoleService);
  private readonly preferences = inject(UiPreferencesService);
  private readonly router = inject(Router);

  protected readonly form = inject(NonNullableFormBuilder).group({
    householdName: [DEFAULT_HOUSEHOLD_NAME, [Validators.required, Validators.minLength(3), Validators.maxLength(40)]],
    userName: [DEMO_USERS.administrador.name, [Validators.required, Validators.minLength(2), Validators.maxLength(40)]],
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { householdName, userName } = this.form.getRawValue();
    this.auth.login(householdName, userName);
    this.roles.setRole('administrador');
    this.preferences.setDisplayName(userName, DEMO_USERS.administrador.memberId);
    void this.router.navigateByUrl('/inicio');
  }
}
