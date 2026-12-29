import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, input, output, signal, viewChild } from '@angular/core';
import { ChatIngredient, ChatTurnView } from '@core/models';
import { IconComponent } from '@shared/components';
import { RecipeChatAnswerComponent } from '../recipe-chat-answer/recipe-chat-answer.component';

@Component({
  selector: 'app-recipe-chat',
  imports: [IconComponent, RecipeChatAnswerComponent],
  templateUrl: './recipe-chat.component.html',
  styleUrl: './recipe-chat.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecipeChatComponent {
  readonly turns = input.required<readonly ChatTurnView[]>();
  readonly busy = input(false);
  readonly restricted = input(false);
  readonly purchaseRequested = output<readonly ChatIngredient[]>();
  readonly sent = output<string>();
  readonly cleared = output<void>();
  readonly closed = output<void>();
  protected readonly draft = signal('');
  private readonly log = viewChild<ElementRef<HTMLElement>>('chatLog');
  private wasBusy = false;

  constructor() {
    afterRenderEffect(() => {
      const busy = this.busy();
      const log = this.log()?.nativeElement;
      const newTurn = busy && !this.wasBusy;
      this.wasBusy = busy;
      if (!newTurn || !log) return;
      const turn = log.lastElementChild as HTMLElement | null;
      if (turn) log.scrollTop = turn.offsetTop;
    });
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.ask(this.draft());
  }

  protected ask(text: string): void {
    const question = text.trim();
    if (this.busy() || this.restricted() || question.length < 3 || question.length > 180) return;
    this.draft.set('');
    this.sent.emit(question);
  }

  protected clear(): void {
    this.draft.set('');
    this.cleared.emit();
  }
}
