import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

let nextId = 0;

@Component({
  selector: 'app-search-bar',
  imports: [IconComponent],
  templateUrl: './search-bar.component.html',
  styleUrl: './search-bar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchBarComponent {
  readonly value = model('');
  readonly placeholder = input('Buscar un alimento…');
  readonly label = input('Buscar un alimento');
  readonly searched = output<string>();
  protected readonly inputId = `search-${nextId++}`;

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.searched.emit(this.value().trim());
  }

  protected clear(): void {
    this.value.set('');
    this.searched.emit('');
  }
}
