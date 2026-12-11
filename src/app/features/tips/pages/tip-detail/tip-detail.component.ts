import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TipService } from '@core/services/tip.service';
import { EmptyStateComponent, IconComponent, PageHeaderComponent, SafetyDisclaimerComponent } from '@shared/components';
import { LabelPipe } from '@shared/pipes/label.pipe';
import { TipCardComponent } from '../../components/tip-card/tip-card.component';

@Component({
  selector: 'app-tip-detail',
  imports: [RouterLink, LabelPipe, PageHeaderComponent, EmptyStateComponent, IconComponent, SafetyDisclaimerComponent, TipCardComponent],
  templateUrl: './tip-detail.component.html',
  styleUrl: './tip-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TipDetailComponent {
  private readonly tips = inject(TipService);

  readonly id = input.required<string>();

  protected readonly tip = computed(() => this.tips.getById(this.id()));
  protected readonly related = computed(() => {
    const tip = this.tip();
    return tip ? this.tips.byCategory(tip.category).filter((other) => other.id !== tip.id).slice(0, 2) : [];
  });
}
