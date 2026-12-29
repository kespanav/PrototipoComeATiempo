import { TestBed } from '@angular/core/testing';
import { ChatTurnView } from '@core/models';
import { RecipeChatComponent } from './recipe-chat.component';

describe('Recipe chat spelling suggestions', () => {
  it('shows the corrected dish and its recipe without an extra request', () => {
    const fixture = TestBed.createComponent(RecipeChatComponent);
    const turns: ChatTurnView[] = [{
      question: 'Quiero preparar LAzaña',
      reply: {
        kind: 'recipe', title: 'Lasaña', corrected: true, servings: 2,
        ingredients: [{ name: 'Pasta', quantity: 300, unit: 'g' }],
        steps: ['Prepara las capas.'],
      },
      stock: [],
    }];
    fixture.componentRef.setInput('turns', turns);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('.correction')?.textContent).toContain('Lasaña');
    expect(root.querySelector('app-recipe-chat-answer')).not.toBeNull();
    expect(root.querySelector('.suggestion')).toBeNull();
  });

  it('asks for confirmation and sends the proposed dish when clicked', () => {
    const fixture = TestBed.createComponent(RecipeChatComponent);
    const sent: string[] = [];
    fixture.componentInstance.sent.subscribe((question) => sent.push(question));
    const turns: ChatTurnView[] = [{
      question: 'sopa de kese', reply: { kind: 'clarification', title: 'Sopa de queso' }, stock: [],
    }];
    fixture.componentRef.setInput('turns', turns);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('app-recipe-chat-answer')).toBeNull();
    root.querySelector<HTMLButtonElement>('.suggestion')!.click();
    expect(sent).toEqual(['Sopa de queso']);
  });
});
