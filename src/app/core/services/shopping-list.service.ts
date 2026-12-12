import { Injectable, computed, inject } from '@angular/core';
import { createMockShopping } from '@core/data/mock-organization';
import { Product, ShoppingDraft, ShoppingItem, ShoppingItemView } from '@core/models';
import { isProduct } from '@core/utils/product.utils';
import { BaseLocalRepository } from './storage/base-local-repository';
import { FoodService } from './food.service';

@Injectable({ providedIn: 'root' })
export class ShoppingListService extends BaseLocalRepository<ShoppingItem> {
  private readonly foods = inject(FoodService);

  protected override get storageKey(): string {
    return 'shopping';
  }

  /** Items compared with the inventory; pending first. */
  readonly views = computed<ShoppingItemView[]>(() => {
    this.foods.items();
    return [...this.items()]
      .sort((a, b) => Number(a.bought) - Number(b.bought) || b.createdAt.localeCompare(a.createdAt))
      .map((item) => ({
        ...item,
        alreadyInInventory: this.foods.hasFoodLike(item.name),
        movedToInventory: item.foodId !== undefined && this.foods.getById(item.foodId) !== undefined,
      }));
  });

  readonly boughtCount = computed(() => this.items().filter((item) => item.bought).length);

  protected override seed(): ShoppingItem[] {
    return createMockShopping(new Date());
  }

  add(name: string, quantity?: string): ShoppingItem {
    return this.create({ name: name.trim(), quantity: quantity?.trim() || undefined, bought: false, createdAt: new Date().toISOString() });
  }

  /** Adds several at once; they stay in the given order (the list shows the newest first). */
  addAll(drafts: readonly ShoppingDraft[]): void {
    const now = Date.now();
    drafts.forEach((draft, index) => {
      const { id } = this.add(draft.name, draft.quantity);
      this.update(id, { createdAt: new Date(now + drafts.length - index).toISOString() });
    });
  }

  /** The product is already waiting to be bought. */
  hasPending(product: Product): boolean {
    return this.items().some((item) => !item.bought && isProduct(item.name, product));
  }

  clearBought(): void {
    this.removeWhere((item) => item.bought);
  }
}
