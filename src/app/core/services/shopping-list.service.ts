import { Injectable, computed, inject } from '@angular/core';
import { createMockShopping } from '@core/data/mock-organization';
import { ShoppingItem, ShoppingItemView } from '@core/models';
import { BaseLocalRepository } from './storage/base-local-repository';
import { FoodService } from './food.service';

@Injectable({ providedIn: 'root' })
export class ShoppingListService extends BaseLocalRepository<ShoppingItem> {
  private readonly foods = inject(FoodService);

  protected override get storageKey(): string {
    return 'shopping';
  }

  /** Items with the computed "already at home" flag; pending first. */
  readonly views = computed<ShoppingItemView[]>(() => {
    this.foods.items();
    return [...this.items()]
      .sort((a, b) => Number(a.bought) - Number(b.bought) || b.createdAt.localeCompare(a.createdAt))
      .map((item) => ({ ...item, alreadyInInventory: this.foods.hasFoodLike(item.name) }));
  });

  readonly boughtCount = computed(() => this.items().filter((item) => item.bought).length);

  protected override seed(): ShoppingItem[] {
    return createMockShopping(new Date());
  }

  add(name: string, quantity?: string): ShoppingItem {
    return this.create({ name: name.trim(), quantity: quantity?.trim() || undefined, bought: false, createdAt: new Date().toISOString() });
  }

  toggleBought(id: string): void {
    const item = this.getById(id);
    if (item) this.update(id, { bought: !item.bought });
  }

  clearBought(): void {
    this.removeWhere((item) => item.bought);
  }
}
