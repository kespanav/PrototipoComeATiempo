import { Injectable, computed, inject } from '@angular/core';
import { FIRST_REVIEW_DAYS } from '@core/data/products';
import { FoodItem, Leftover, Preparation, PreparedRecipe, Recipe } from '@core/models';
import { addDays, startOfDay } from '@core/utils/date.utils';
import { FoodActionsService } from './food-actions.service';
import { FoodService } from './food.service';
import { BaseLocalRepository } from './storage/base-local-repository';
import { ToastService } from './toast.service';

/** Recipes marked as prepared. Preparing one takes its ingredients out of the inventory. */
@Injectable({ providedIn: 'root' })
export class RecipePreparationService extends BaseLocalRepository<PreparedRecipe> {
  private readonly foods = inject(FoodService);
  private readonly actions = inject(FoodActionsService);
  private readonly toast = inject(ToastService);

  protected override get storageKey(): string {
    return 'prepared-recipes';
  }

  /** Only the latest preparation can be undone, so the inventory stays consistent. */
  readonly latest = computed(() => this.items().at(-1));

  protected override seed(): PreparedRecipe[] {
    return [];
  }

  lastOf(recipeId: string): PreparedRecipe | undefined {
    return this.items().filter((prepared) => prepared.recipeId === recipeId).at(-1);
  }

  prepare(recipe: Recipe, { uses, leftover }: Preparation): void {
    const names = new Map(uses.map(({ foodId }) => [foodId, this.foods.getById(foodId)?.name ?? '']));
    const records = this.actions.consume(uses);
    const previous = this.items().map((prepared) => ({ ...prepared, uses: [] }));
    this.commit(previous);
    const kept = leftover && this.keep(recipe, leftover);
    this.create({ recipeId: recipe.id, preparedAt: new Date().toISOString(), uses: records, leftoverId: kept?.id });

    const finished = records.filter(({ removed }) => removed).map(({ foodId }) => names.get(foodId));
    const used = records.length > 0 ? 'Descontamos los ingredientes de tu inventario.' : 'No descontamos alimentos del inventario.';
    const ended = finished.length > 0 ? ` Se terminó: ${finished.join(', ')}.` : '';
    const saved = kept ? ' Lo que guardaste está en Comidas preparadas.' : '';
    this.toast.success(`Marcaste ${recipe.title} como preparada. ${used}${ended}${saved}`);
  }

  undoLatest(): void {
    const prepared = this.latest();
    if (!prepared) return;
    if (prepared.leftoverId) this.actions.consume([{ foodId: prepared.leftoverId, quantity: Infinity }]);
    this.actions.undoConsume(prepared.uses);
    this.remove(prepared.id);
    this.toast.show('Deshicimos la preparación y los ingredientes volvieron al inventario.', 'info');
  }

  /** The review date is an editable suggestion, not a conservation time. */
  private keep(recipe: Recipe, { portions, location }: Leftover): FoodItem {
    const now = new Date();
    const draft = {
      name: recipe.title,
      category: 'preparados',
      quantity: portions,
      unit: 'porciones',
      dateType: 'preparacion',
      date: now.toISOString(),
      location,
      reviewDate: startOfDay(addDays(now, FIRST_REVIEW_DAYS.preparados)).toISOString(),
      notes: 'Preparada con una receta de la app.',
    } as const;
    return this.actions.add(draft, true, true);
  }
}
