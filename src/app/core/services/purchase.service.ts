import { Injectable, inject } from '@angular/core';
import { LOCATION_LABELS } from '@core/data/labels';
import { IngredientMatch, ShoppingItem } from '@core/models';
import { purchaseToFood } from '@core/utils/purchase.utils';
import { formatQuantity } from '@core/utils/quantity.utils';
import { FoodActionsService } from './food-actions.service';
import { FoodService } from './food.service';
import { RoleService } from './role.service';
import { ShoppingListService } from './shopping-list.service';
import { ToastService } from './toast.service';

/** Connects recipes, the shopping list and the inventory. */
@Injectable({ providedIn: 'root' })
export class PurchaseService {
  private readonly shopping = inject(ShoppingListService);
  private readonly foods = inject(FoodService);
  private readonly actions = inject(FoodActionsService);
  private readonly role = inject(RoleService);
  private readonly toast = inject(ToastService);

  /** Adds the ingredients that are not on the list yet. */
  addMissing(ingredients: readonly IngredientMatch[]): void {
    const pending = ingredients.filter(({ product }) => !this.shopping.hasPending(product));
    pending.forEach(({ product, shortage }) => this.shopping.add(product.name, formatQuantity(shortage?.quantity ?? product.quantity, shortage?.unit ?? product.unit)));
    if (pending.length === 0) return;
    const names = pending.map(({ product }) => product.name).join(', ');
    this.toast.success(`Agregamos a tu lista de compras: ${names}.`);
  }

  /** Bought → the food goes to the inventory. Unchecked → that food is taken out again. */
  toggleBought(id: string): void {
    const item = this.shopping.getById(id);
    if (!item) return;
    if (item.bought) this.undo(item);
    else this.complete(item);
  }

  /** Whoever cannot delete the food that was created cannot undo the purchase either. */
  canUndo(item: ShoppingItem): boolean {
    const food = item.foodId ? this.foods.getById(item.foodId) : undefined;
    return !food || this.role.canDeleteFood(food.addedBy);
  }

  private complete(item: ShoppingItem): void {
    const draft = purchaseToFood(item, new Date());
    if (!draft) {
      this.shopping.update(item.id, { bought: true });
      this.toast.show(`Marcamos ${item.name} como comprado. No va al inventario porque no es un alimento.`, 'info');
      return;
    }
    const food = this.actions.add(draft, true, true);
    this.shopping.update(item.id, { bought: true, foodId: food.id });
    this.toast.success(`${food.name} ya está en tu inventario (${LOCATION_LABELS[food.location]}). Puedes cambiar su lugar y fecha de revisión.`);
  }

  private undo(item: ShoppingItem): void {
    if (!this.canUndo(item)) return;
    const inInventory = item.foodId !== undefined && this.foods.getById(item.foodId) !== undefined;
    if (item.foodId && inInventory) this.actions.delete(item.foodId, true);
    this.shopping.update(item.id, { bought: false, foodId: undefined });
    if (inInventory) this.toast.show(`${item.name} volvió a la lista y salió del inventario.`, 'info');
  }
}
