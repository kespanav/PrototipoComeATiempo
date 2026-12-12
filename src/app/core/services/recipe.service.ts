import { Injectable, computed, inject } from '@angular/core';
import { RECIPES } from '@core/data/recipes';
import { FoodItem, RecipeMatch } from '@core/models';
import { bySuggestion, matchRecipe, shouldUseSoon, suitsConditions } from '@core/utils/recipe-match.utils';
import { ClockService } from './clock.service';
import { FoodService } from './food.service';
import { HealthProfileService } from './health-profile.service';

/** Recipe suggestions from the inventory and the user's own health conditions. */
@Injectable({ providedIn: 'root' })
export class RecipeService {
  private readonly foods = inject(FoodService);
  private readonly health = inject(HealthProfileService);
  private readonly clock = inject(ClockService);

  private readonly all = computed<RecipeMatch[]>(() => {
    const now = this.clock.now();
    return RECIPES.map((recipe) => matchRecipe(recipe, this.foods.items(), now));
  });

  /** Recipes for the user, best suggestion first. */
  readonly suggestions = computed(() =>
    this.all()
      .filter(({ recipe }) => suitsConditions(recipe, this.health.conditionIds()))
      .sort(bySuggestion),
  );

  /** Best recipe that uses a food whose review date is close. */
  readonly highlight = computed(() => this.suggestions().find((match) => match.useSoon.length > 0));

  readonly foodsToUseSoon = computed<FoodItem[]>(() => {
    const now = this.clock.now();
    return this.foods.entries().map((entry) => entry.item).filter((food) => shouldUseSoon(food, now));
  });

  getMatch(id: string): RecipeMatch | undefined {
    return this.all().find(({ recipe }) => recipe.id === id);
  }
}
