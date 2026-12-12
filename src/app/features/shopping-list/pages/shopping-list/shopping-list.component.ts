import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { ShoppingDraft, ShoppingItem } from '@core/models';
import { ListReaderService } from '@core/services/list-reader.service';
import { PurchaseService } from '@core/services/purchase.service';
import { ShoppingListService } from '@core/services/shopping-list.service';
import { ToastService } from '@core/services/toast.service';
import { EmptyStateComponent, IconComponent, ModalSheetComponent, PageHeaderComponent } from '@shared/components';
import { readImageAsDataUrl } from '@shared/utils/image.utils';
import { AddItemFormComponent } from '../../components/add-item-form/add-item-form.component';
import { SheetReviewComponent } from '../../components/sheet-review/sheet-review.component';
import { SheetUploadComponent } from '../../components/sheet-upload/sheet-upload.component';
import { ShoppingItemRowComponent } from '../../components/shopping-item-row/shopping-item-row.component';

/** Enough detail to read handwriting without sending a huge photo. */
const SHEET_PHOTO_SIDE = 1600;

@Component({
  selector: 'app-shopping-list',
  imports: [
    PageHeaderComponent,
    EmptyStateComponent,
    IconComponent,
    ModalSheetComponent,
    AddItemFormComponent,
    SheetUploadComponent,
    SheetReviewComponent,
    ShoppingItemRowComponent,
  ],
  templateUrl: './shopping-list.component.html',
  styleUrl: './shopping-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShoppingListComponent {
  private readonly shopping = inject(ShoppingListService);
  private readonly purchases = inject(PurchaseService);
  private readonly toast = inject(ToastService);
  private readonly reader = inject(ListReaderService);

  protected readonly pending = computed(() => this.shopping.views().filter((item) => !item.bought));
  protected readonly bought = computed(() => this.shopping.views().filter((item) => item.bought));

  /** "Subir hoja": photo → reading → review of what was read. */
  protected readonly sheetOpen = signal(false);
  protected readonly reading = signal(false);
  protected readonly sheetError = signal<string | null>(null);
  protected readonly readItems = signal<readonly ShoppingDraft[] | null>(null);
  protected readonly pendingNames = computed(() => this.pending().map(({ name }) => name));
  private request?: AbortController;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.request?.abort());
  }

  protected showSheet(open: boolean): void {
    this.request?.abort();
    this.reading.set(false);
    this.sheetError.set(null);
    this.readItems.set(null);
    this.sheetOpen.set(open);
  }

  protected async readSheet(file: File): Promise<void> {
    const request = (this.request = new AbortController());
    this.sheetError.set(null);
    this.reading.set(true);
    try {
      const items = await this.reader.read(await readImageAsDataUrl(file, SHEET_PHOTO_SIDE), request.signal);
      if (!request.signal.aborted) this.readItems.set(items);
    } catch (problem) {
      if (!request.signal.aborted) this.sheetError.set(problem instanceof Error ? problem.message : 'No pudimos leer la hoja.');
    } finally {
      if (!request.signal.aborted) this.reading.set(false);
    }
  }

  protected addFromSheet(items: readonly ShoppingDraft[]): void {
    this.shopping.addAll(items);
    this.showSheet(false);
    this.toast.success(`Agregamos ${items.length} producto(s) de tu hoja a la lista.`);
  }

  protected add(item: ShoppingDraft): void {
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
