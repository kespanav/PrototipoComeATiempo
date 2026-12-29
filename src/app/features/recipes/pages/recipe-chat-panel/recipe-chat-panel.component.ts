import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { ChatTurn } from '@core/models';
import { ClockService } from '@core/services/clock.service';
import { FoodService } from '@core/services/food.service';
import { HealthProfileService } from '@core/services/health-profile.service';
import { RecipeChatService } from '@core/services/recipe-chat.service';
import { compareChatIngredient } from '@core/utils/chat-stock.utils';
import { RecipeChatComponent } from '../../components/recipe-chat/recipe-chat.component';

@Component({
  selector: 'app-recipe-chat-panel',
  imports: [RecipeChatComponent],
  templateUrl: './recipe-chat-panel.component.html',
  styleUrl: './recipe-chat-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecipeChatPanelComponent {
  private readonly chat = inject(RecipeChatService);
  private readonly foods = inject(FoodService);
  private readonly clock = inject(ClockService);
  private readonly health = inject(HealthProfileService);
  private readonly history = signal<ChatTurn[]>([]);
  private controller?: AbortController;
  protected readonly restricted = computed(() => this.health.conditionIds().length > 0);
  protected readonly busy = signal(false);
  protected readonly turns = computed(() => this.history().map((turn) => ({
    ...turn,
    stock: turn.reply?.kind === 'recipe'
      ? turn.reply.ingredients.map((ingredient) => compareChatIngredient(ingredient, this.foods.items(), this.clock.now()))
      : [],
  })));

  constructor() {
    inject(DestroyRef).onDestroy(() => this.controller?.abort());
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
