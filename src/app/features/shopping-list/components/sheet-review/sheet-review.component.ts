import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, output } from '@angular/core';
import { ShoppingDraft } from '@core/models';
import { normalizeText } from '@core/utils/text.utils';
import { IconComponent } from '@shared/components';

/** Second step of "Subir hoja": correct what was read before adding it to the list. */
@Component({
  selector: 'app-sheet-review',
  imports: [IconComponent],
  templateUrl: './sheet-review.component.html',
  styleUrl: './sheet-review.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetReviewComponent {
  readonly items = input.required<readonly ShoppingDraft[]>();
  /** Names that are already waiting to be bought. */
  readonly pending = input<readonly string[]>([]);
  readonly confirmed = output<ShoppingDraft[]>();
  readonly retried = output<void>();

  private readonly drafts = linkedSignal(() => this.items().map((item, id) => ({ ...item, id })));
  private readonly pendingNames = computed(() => new Set(this.pending().map(normalizeText)));

  protected readonly rows = computed(() =>
    this.drafts().map((draft) => ({
      ...draft,
      empty: draft.name.trim() === '',
      onList: this.pendingNames().has(normalizeText(draft.name)),
    })),
  );
  protected readonly valid = computed(() => this.rows().length > 0 && this.rows().every((row) => !row.empty));

  protected change(id: number, field: keyof ShoppingDraft, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.drafts.update((drafts) => drafts.map((draft) => (draft.id === id ? { ...draft, [field]: value } : draft)));
  }

  protected remove(id: number): void {
    this.drafts.update((drafts) => drafts.filter((draft) => draft.id !== id));
  }

  protected submit(event: Event): void {
    event.preventDefault();
    if (!this.valid()) return;
    this.confirmed.emit(this.drafts().map(({ name, quantity }) => ({ name: name.trim(), quantity: quantity.trim() })));
  }
}
