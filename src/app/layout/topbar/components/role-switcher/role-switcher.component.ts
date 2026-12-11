import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Role } from '@core/models';
import { IconComponent } from '@shared/components';

/** Segmented control "Administrador | Integrante" (prototype only). */
@Component({
  selector: 'app-role-switcher',
  imports: [IconComponent],
  templateUrl: './role-switcher.component.html',
  styleUrl: './role-switcher.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoleSwitcherComponent {
  readonly role = input.required<Role>();
  readonly roleChange = output<Role>();

  protected readonly options: readonly { value: Role; label: string; icon: string }[] = [
    { value: 'administrador', label: 'Administrador', icon: 'shield' },
    { value: 'integrante', label: 'Integrante', icon: 'person' },
  ];

  protected select(value: Role): void {
    if (value !== this.role()) this.roleChange.emit(value);
  }
}
