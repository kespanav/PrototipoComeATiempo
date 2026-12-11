import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Tip } from '@core/models';
import { IconComponent } from '@shared/components';
import { LabelPipe } from '@shared/pipes/label.pipe';

@Component({
  selector: 'app-tip-card',
  imports: [RouterLink, IconComponent, LabelPipe],
  templateUrl: './tip-card.component.html',
  styleUrl: './tip-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TipCardComponent {
  readonly tip = input.required<Tip>();
}
