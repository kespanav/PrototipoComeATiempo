import { ChangeDetectionStrategy, Component, ElementRef, effect, input, output, viewChild } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

/** Native `<dialog>`: centered modal on desktop, bottom sheet on phones. */
@Component({
  selector: 'app-modal-sheet',
  imports: [IconComponent],
  templateUrl: './modal-sheet.component.html',
  styleUrl: './modal-sheet.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalSheetComponent {
  readonly open = input(false);
  readonly title = input.required<string>();
  readonly closed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    effect(() => {
      const element = this.dialog().nativeElement;
      if (this.open() && !element.open) element.showModal();
      if (!this.open() && element.open) element.close();
    });
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) this.dialog().nativeElement.close();
  }

  protected onClose(): void {
    if (this.open()) this.closed.emit();
  }
}
