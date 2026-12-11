import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal } from '@angular/core';
import { Router } from '@angular/router';
import { TIP_CATEGORIES, TipCategory } from '@core/models';
import { TipService } from '@core/services/tip.service';
import { PageHeaderComponent, SafetyDisclaimerComponent } from '@shared/components';
import { CategoryFilterComponent } from '../../components/category-filter/category-filter.component';
import { TipCardComponent } from '../../components/tip-card/tip-card.component';

@Component({
  selector: 'app-tips-list',
  imports: [PageHeaderComponent, SafetyDisclaimerComponent, CategoryFilterComponent, TipCardComponent],
  templateUrl: './tips-list.component.html',
  styleUrl: './tips-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TipsListComponent {
  private readonly tipsService = inject(TipService);
  private readonly router = inject(Router);

  /** Query param `?categoria=` bound by the router. */
  readonly categoria = input<string>();

  protected readonly category = linkedSignal<TipCategory | null>(() => {
    const value = this.categoria() as TipCategory | undefined;
    return value && TIP_CATEGORIES.includes(value) ? value : null;
  });
  protected readonly tips = computed(() => this.tipsService.byCategory(this.category()));

  protected select(category: TipCategory | null): void {
    this.category.set(category);
    void this.router.navigate([], { queryParams: { categoria: category }, replaceUrl: true });
  }
}
