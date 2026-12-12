import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { CurrentUserService } from '@core/services/current-user.service';
import { HouseholdService } from '@core/services/household.service';
import { RoleService } from '@core/services/role.service';
import { ThemeService } from '@core/services/theme.service';
import { ToastService } from '@core/services/toast.service';
import { UiPreferencesService } from '@core/services/ui-preferences.service';
import { FormFieldErrorComponent, IconComponent, PageHeaderComponent } from '@shared/components';
import { HasPermissionDirective } from '@shared/directives/has-permission.directive';
import { LabelPipe } from '@shared/pipes/label.pipe';
import { ThemePickerComponent } from '../../components/theme-picker/theme-picker.component';

@Component({
  selector: 'app-settings',
  imports: [ReactiveFormsModule, RouterLink, HasPermissionDirective, LabelPipe, PageHeaderComponent, FormFieldErrorComponent, IconComponent, ThemePickerComponent],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {
  protected readonly preferences = inject(UiPreferencesService);
  protected readonly roles = inject(RoleService);
  protected readonly theme = inject(ThemeService);
  protected readonly user = inject(CurrentUserService).user;
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  protected readonly nameForm = inject(NonNullableFormBuilder).group({
    displayName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(40)]],
  });

  private readonly household = inject(HouseholdService);
  protected readonly householdForm = inject(NonNullableFormBuilder).group({
    name: [this.household.name(), [Validators.required, Validators.minLength(3), Validators.maxLength(40)]],
  });

  constructor() {
    // Keep the field in sync when the user changes.
    effect(() => this.nameForm.reset({ displayName: this.user().name }));
  }

  protected toggleSimpleMode(event: Event): void {
    const enabled = (event.target as HTMLInputElement).checked;
    this.preferences.setSimpleMode(enabled);
    this.toast.show(enabled ? 'Modo sencillo activado.' : 'Modo sencillo desactivado.', 'info');
  }

  protected restoreTheme(): void {
    this.theme.restoreDefault();
    this.toast.show('Volvimos al modo claro con el color verde.', 'info');
  }

  protected saveName(): void {
    if (this.nameForm.invalid) {
      this.nameForm.markAllAsTouched();
      return;
    }
    this.preferences.setDisplayName(this.nameForm.getRawValue().displayName);
    this.toast.success('Guardamos tu nombre visible.');
  }

  protected logout(): void {
    this.auth.logout();
  }

  protected saveHousehold(): void {
    if (this.householdForm.invalid) return this.householdForm.markAllAsTouched();
    this.household.rename(this.householdForm.getRawValue().name);
    this.toast.success('Guardamos el nombre del hogar.');
  }
}
