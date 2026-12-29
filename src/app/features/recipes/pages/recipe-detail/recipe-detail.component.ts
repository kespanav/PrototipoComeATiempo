import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConsumptionLine, IngredientMatch, Preparation } from '@core/models';
import { ClockService } from '@core/services/clock.service';
import { FoodService } from '@core/services/food.service';
import { HealthProfileService } from '@core/services/health-profile.service';
import { PurchaseService } from '@core/services/purchase.service';
import { RecipePreparationService } from '@core/services/recipe-preparation.service';
import { RecipeService } from '@core/services/recipe.service';
import { ShoppingListService } from '@core/services/shopping-list.service';
import { planConsumption } from '@core/utils/consumption.utils';
import { reviewHint } from '@core/utils/review-status.utils';
import { EmptyStateComponent, IconComponent, ModalSheetComponent, PageHeaderComponent, SafetyDisclaimerComponent } from '@shared/components';
import { IngredientRowComponent } from '../../components/ingredient-row/ingredient-row.component';
import { PrepareFormComponent } from '../../components/prepare-form/prepare-form.component';
import { PreparePanelComponent } from '../../components/prepare-panel/prepare-panel.component';

@Component({
  selector: 'app-recipe-detail',
  imports: [
    RouterLink,
    PageHeaderComponent,
    SafetyDisclaimerComponent,
    EmptyStateComponent,
    IconComponent,
    ModalSheetComponent,
    IngredientRowComponent,
    PreparePanelComponent,
    PrepareFormComponent,
  ],
  templateUrl: './recipe-detail.component.html',
  styleUrl: './recipe-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecipeDetailComponent {
  private readonly recipes = inject(RecipeService);
  private readonly shopping = inject(ShoppingListService);
  private readonly purchases = inject(PurchaseService);
  private readonly foods = inject(FoodService);
  private readonly preparations = inject(RecipePreparationService);
  private readonly health = inject(HealthProfileService);
  protected readonly now = inject(ClockService).now;

  readonly id = input.required<string>();

  protected readonly match = computed(() => this.recipes.getMatch(this.id()));
  protected readonly rows = computed(() =>
    (this.match()?.ingredients ?? []).map((ingredient) => ({ ingredient, onList: this.shopping.hasPending(ingredient.product) })),
  );
  protected readonly toBuy = computed(() =>
    this.rows().filter(({ ingredient, onList }) => (ingredient.state === 'missing' || !!ingredient.shortage) && !onList).map(({ ingredient }) => ingredient),
  );
  protected readonly reason = computed(() =>
    (this.match()?.useSoon ?? []).map((food) => `${food.name} (${reviewHint(food.reviewDate, this.now()).toLowerCase()})`).join(', '),
  );

  /** The user's conditions, split by whether the recipe takes them into account. */
  protected readonly considered = computed(() => this.health.conditions().filter(({ id }) => this.match()?.recipe.conditions.includes(id)));
  protected readonly notConsidered = computed(() =>
    this.health.conditions().filter(({ id }) => !this.match()?.recipe.conditions.includes(id)).map(({ name }) => name.toLowerCase()).join(', '),
  );

  /** Suggested amounts, fixed while the dialog is open so they do not change under the user. */
  protected readonly plan = signal<readonly ConsumptionLine[] | null>(null);
  protected readonly missingNames = computed(() => (this.match()?.missing ?? []).map(({ product }) => product.name).join(', '));
  protected readonly lastPrepared = computed(() => this.preparations.lastOf(this.id()));
  protected readonly canUndo = computed(() => this.lastPrepared() !== undefined && this.lastPrepared() === this.preparations.latest());

  protected openPrepare(): void {
    const match = this.match();
    if (match) this.plan.set(planConsumption(match.recipe, this.foods.items(), new Date()));
  }

  protected prepare(preparation: Preparation): void {
    const match = this.match();
    this.plan.set(null);
    if (match) this.preparations.prepare(match.recipe, preparation);
  }

  protected undo(): void {
    this.preparations.undoLatest();
  }

  protected addToList(ingredients: readonly IngredientMatch[]): void {
    this.purchases.addMissing(ingredients);
  }
}
