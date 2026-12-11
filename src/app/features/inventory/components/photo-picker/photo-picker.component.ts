import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { IconComponent } from '@shared/components';
import { readImageAsDataUrl } from '@shared/utils/image.utils';

/** Optional photo with preview. Emits a dataURL ('' when removed). */
@Component({
  selector: 'app-photo-picker',
  imports: [IconComponent],
  templateUrl: './photo-picker.component.html',
  styleUrl: './photo-picker.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PhotoPickerComponent {
  readonly value = input('');
  readonly valueChange = output<string>();
  protected readonly error = signal<string | null>(null);
  protected readonly loading = signal(false);

  protected async onFile(event: Event): Promise<void> {
    const inputElement = event.target as HTMLInputElement;
    const file = inputElement.files?.[0];
    inputElement.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      this.error.set('Elige un archivo de imagen (JPG o PNG).');
      return;
    }
    this.error.set(null);
    this.loading.set(true);
    try {
      this.valueChange.emit(await readImageAsDataUrl(file));
    } catch (problem) {
      this.error.set(problem instanceof Error ? problem.message : 'No se pudo cargar la foto.');
    } finally {
      this.loading.set(false);
    }
  }
}
