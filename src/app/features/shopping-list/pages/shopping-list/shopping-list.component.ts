import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ShoppingItem } from '@core/models';
import { PurchaseService } from '@core/services/purchase.service';
import { ShoppingListService } from '@core/services/shopping-list.service';
import { ToastService } from '@core/services/toast.service';
import { EmptyStateComponent, IconComponent, PageHeaderComponent } from '@shared/components';
import { AddItemFormComponent, NewShoppingItem } from '../../components/add-item-form/add-item-form.component';
import { ShoppingItemRowComponent } from '../../components/shopping-item-row/shopping-item-row.component';

@Component({
  selector: 'app-shopping-list',
  imports: [PageHeaderComponent, EmptyStateComponent, IconComponent, AddItemFormComponent, ShoppingItemRowComponent],
  templateUrl: './shopping-list.component.html',
  styleUrl: './shopping-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShoppingListComponent {
  private readonly shopping = inject(ShoppingListService);
  private readonly purchases = inject(PurchaseService);
  private readonly toast = inject(ToastService);

  protected readonly pending = computed(() => this.shopping.views().filter((item) => !item.bought));
  protected readonly bought = computed(() => this.shopping.views().filter((item) => item.bought));

  protected add(item: NewShoppingItem): void {
    const created = this.shopping.add(item.name, item.quantity);
    const atHome = this.shopping.views().find((view) => view.id === created.id)?.alreadyInInventory;
    this.toast.show(atHome ? `Agregado. Ojo: ya tienes ${created.name} en casa.` : `Agregamos ${created.name} a la lista.`, atHome ? 'info' : 'success');
  }

  protected toggle(id: string): void {
    this.purchases.toggleBought(id);
  }

  protected isLocked(item: ShoppingItem): boolean {
    return item.bought && !this.purchases.canUndo(item);
  }

  protected remove(id: string): void {
    this.shopping.remove(id);
  }

  protected clearBought(): void {
    const count = this.shopping.boughtCount();
    this.shopping.clearBought();
    this.toast.success(`Limpiamos ${count} producto(s) de la lista. Los alimentos siguen en tu inventario.`);
  }
}
