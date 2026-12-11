import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

/** Mandatory notice: the app helps to remember, it does not certify food. */
@Component({
  selector: 'app-safety-disclaimer',
  imports: [IconComponent],
  templateUrl: './safety-disclaimer.component.html',
  styleUrl: './safety-disclaimer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SafetyDisclaimerComponent {}
