import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { IconComponent } from '@shared/components';

/** First step of "Subir hoja": choose the photo or PDF and wait for it to be read. */
@Component({
  selector: 'app-sheet-upload',
  imports: [IconComponent],
  templateUrl: './sheet-upload.component.html',
  styleUrl: './sheet-upload.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetUploadComponent {
  readonly reading = input(false);
  readonly error = input<string | null>(null);
  readonly chosen = output<File>();

  protected onFile(event: Event): void {
    const element = event.target as HTMLInputElement;
    const file = element.files?.[0];
    element.value = '';
    if (file) this.chosen.emit(file);
  }
}
