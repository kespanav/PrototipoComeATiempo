import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Tip } from '@core/models';
import { IconComponent } from '@shared/components';

@Component({
  selector: 'app-tip-of-the-day',
  imports: [RouterLink, IconComponent],
  templateUrl: './tip-of-the-day.component.html',
  styleUrl: './tip-of-the-day.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TipOfTheDayComponent {
  readonly tip = input.required<Tip>();
}
