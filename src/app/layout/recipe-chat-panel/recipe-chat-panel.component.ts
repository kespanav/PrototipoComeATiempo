import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterRenderEffect, computed, inject, model, signal, viewChild } from '@angular/core';
import { ChatIngredient, ChatTurn } from '@core/models';
import { ClockService } from '@core/services/clock.service';
import { FoodService } from '@core/services/food.service';
import { HealthProfileService } from '@core/services/health-profile.service';
import { PurchaseService } from '@core/services/purchase.service';
import { RecipeChatService } from '@core/services/recipe-chat.service';
import { compareChatIngredient } from '@core/utils/chat-stock.utils';
import { RecipeChatComponent } from '@features/recipes/components/recipe-chat/recipe-chat.component';
import { IconComponent } from '@shared/components';

@Component({
  selector: 'app-recipe-chat-panel',
  imports: [RecipeChatComponent, IconComponent],
  templateUrl: './recipe-chat-panel.component.html',
  styleUrl: './recipe-chat-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecipeChatPanelComponent {
  private readonly chat = inject(RecipeChatService);
  private readonly foods = inject(FoodService);
  private readonly clock = inject(ClockService);
  private readonly purchases = inject(PurchaseService);
  private readonly health = inject(HealthProfileService);
  private readonly history = signal<ChatTurn[]>([]);
  private controller?: AbortController;
  readonly open = model(false);
  private readonly launcher = viewChild<ElementRef<HTMLButtonElement>>('launcher');
  private readonly drawer = viewChild<ElementRef<HTMLElement>>('drawer');
  protected readonly restricted = computed(() => this.health.conditionIds().length > 0);
  protected readonly busy = signal(false);
  protected readonly turns = computed(() => this.history().map((turn) => ({
    ...turn,
    stock: turn.reply?.kind === 'recipe'
      ? turn.reply.ingredients.map((ingredient) => {
        const stock = compareChatIngredient(ingredient, this.foods.items(), this.clock.now());
        return { ...stock, purchaseState: this.purchases.chatPurchaseState(stock) };
      })
      : [],
  })));

  constructor() {
    inject(DestroyRef).onDestroy(() => this.controller?.abort());
    afterRenderEffect(() => {
      if (this.open()) this.drawer()?.nativeElement.focus();
    });
  }

  protected toggle(): void {
    if (this.open()) this.close();
    else this.open.set(true);
  }

  protected close(): void {
    this.open.set(false);
    this.launcher()?.nativeElement.focus();
  }

  protected async send(question: string): Promise<void> {
    if (this.busy() || this.restricted()) return;
    const controller = new AbortController();
    this.controller = controller;
    this.history.update((turns) => [...turns.slice(-5), { question }]);
    this.busy.set(true);
    try {
      const reply = await this.chat.ask(question, controller.signal);
      if (!controller.signal.aborted) this.finish({ question, reply });
    } catch (error) {
      if (!controller.signal.aborted) this.finish({ question, error: error instanceof Error ? error.message : 'No pudimos obtener la receta.' });
    } finally {
      if (this.controller === controller) {
        this.controller = undefined;
        this.busy.set(false);
      }
    }
  }

  protected addMissing(ingredients: readonly ChatIngredient[]): void {
    if (this.restricted()) return;
    const stock = ingredients.map((ingredient) => compareChatIngredient(ingredient, this.foods.items(), this.clock.now()));
    this.purchases.addChatMissing(stock);
  }

  protected clear(): void {
    this.controller?.abort();
    this.controller = undefined;
    this.busy.set(false);
    this.history.set([]);
  }

  private finish(turn: ChatTurn): void {
    this.history.update((turns) => [...turns.slice(0, -1), turn]);
  }
}
