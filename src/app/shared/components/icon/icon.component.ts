import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Material Symbols Rounded icon (decorative). */
@Component({
  selector: 'app-icon',
  template: `<span class="material-symbols-rounded" [class.filled]="filled()" [style.font-size.px]="size()" aria-hidden="true">{{ name() }}</span>`,
  styleUrl: './icon.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconComponent {
  readonly name = input.required<string>();
  readonly size = input<number | null>(null);
  readonly filled = input(false);
}
