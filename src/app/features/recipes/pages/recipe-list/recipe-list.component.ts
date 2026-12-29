import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATEGORY_EMOJI } from '@core/data/labels';
import { ClockService } from '@core/services/clock.service';
import { HealthProfileService } from '@core/services/health-profile.service';
import { RecipeService } from '@core/services/recipe.service';
import { reviewHint } from '@core/utils/review-status.utils';
import { EmptyStateComponent, IconComponent, PageHeaderComponent, SafetyDisclaimerComponent } from '@shared/components';
import { RecipeChatPanelComponent } from '../recipe-chat-panel/recipe-chat-panel.component';
import { RecipeCardComponent } from '../../components/recipe-card/recipe-card.component';

type RecipeFilter = 'todas' | 'pronto' | 'completas';

@Component({
  selector: 'app-recipe-list',
  imports: [RouterLink, PageHeaderComponent, SafetyDisclaimerComponent, EmptyStateComponent, IconComponent, RecipeCardComponent, RecipeChatPanelComponent],
  templateUrl: './recipe-list.component.html',
  styleUrl: './recipe-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecipeListComponent {
  private readonly recipes = inject(RecipeService);
  private readonly clock = inject(ClockService);
  protected readonly conditions = inject(HealthProfileService).conditions;

  protected readonly filters: readonly { id: RecipeFilter; label: string }[] = [
    { id: 'todas', label: 'Todas' },
    { id: 'pronto', label: 'Usan lo de pronto' },
    { id: 'completas', label: 'Tengo todo' },
  ];
  protected readonly filter = signal<RecipeFilter>('todas');
  /** Food chosen in "Para usar pronto"; null shows every recipe. */
  protected readonly foodId = signal<string | null>(null);

  protected readonly foods = computed(() =>
    this.recipes.foodsToUseSoon().map((food) => ({
      id: food.id,
      name: food.name,
      emoji: CATEGORY_EMOJI[food.category],
      hint: reviewHint(food.reviewDate, this.clock.now()),
    })),
  );

  protected readonly matches = computed(() => {
    const filter = this.filter();
    const foodId = this.foodId();
    return this.recipes
      .suggestions()
      .filter((match) => filter !== 'pronto' || match.useSoon.length > 0)
      .filter((match) => filter !== 'completas' || (match.missing.length === 0 && match.ingredients.every((i) => i.state === 'available' && !i.quantityUnknown)))
      .filter((match) => foodId === null || match.ingredients.some(({ food }) => food?.id === foodId));
  });

  protected toggleFood(id: string): void {
    this.foodId.update((current) => (current === id ? null : id));
  }

  protected showAll(): void {
    this.filter.set('todas');
    this.foodId.set(null);
  }
}
