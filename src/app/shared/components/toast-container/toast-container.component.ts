import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ToastMessage, ToastTone } from '@core/models';
import { IconComponent } from '../icon/icon.component';

const ICONS: Record<ToastTone, string> = { info: 'notifications', success: 'check_circle', warning: 'error' };

@Component({
  selector: 'app-toast-container',
  imports: [IconComponent],
  templateUrl: './toast-container.component.html',
  styleUrl: './toast-container.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastContainerComponent {
  readonly toasts = input.required<readonly ToastMessage[]>();
  readonly dismissed = output<string>();
  protected readonly icons = ICONS;
}
