import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '@shared/components';

interface QuickAction {
  label: string;
  description: string;
  icon: string;
  route: string;
  primary?: boolean;
}

@Component({
  selector: 'app-quick-actions',
  imports: [RouterLink, IconComponent],
  templateUrl: './quick-actions.component.html',
  styleUrl: './quick-actions.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuickActionsComponent {
  readonly remindersDue = input(0);

  protected readonly actions = computed<QuickAction[]>(() => [
    { label: 'Agregar alimento', description: 'Registra lo que guardaste', icon: 'add', route: '/inventario/nuevo', primary: true },
    { label: 'Inventario', description: 'Refri, congelador, despensa', icon: 'deployed_code', route: '/inventario' },
    { label: 'Recordatorios', description: `${this.remindersDue()} por revisar`, icon: 'notifications', route: '/recordatorios' },
    { label: 'Consejos', description: 'Guía de conservación', icon: 'menu_book', route: '/consejos' },
  ]);
}
