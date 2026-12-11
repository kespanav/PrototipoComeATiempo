import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ModalSheetComponent } from '../modal-sheet/modal-sheet.component';

@Component({
  selector: 'app-confirm-dialog',
  imports: [ModalSheetComponent],
  templateUrl: './confirm-dialog.component.html',
  styleUrl: './confirm-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmDialogComponent {
  readonly open = input(false);
  readonly title = input('¿Quieres continuar?');
  readonly message = input.required<string>();
  readonly confirmLabel = input('Confirmar');
  readonly cancelLabel = input('Cancelar');
  readonly tone = input<'primary' | 'warning'>('primary');
  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
}
