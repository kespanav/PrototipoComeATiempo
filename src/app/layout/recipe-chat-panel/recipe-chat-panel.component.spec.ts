import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, RouterOutlet, provideRouter } from '@angular/router';
import { ChatIngredientStock, ChatRecipe, FoodItem } from '@core/models';
import { ClockService } from '@core/services/clock.service';
import { FoodService } from '@core/services/food.service';
import { HealthProfileService } from '@core/services/health-profile.service';
import { PurchaseService } from '@core/services/purchase.service';
import { RecipeChatService } from '@core/services/recipe-chat.service';
import { RecipeChatPanelComponent } from './recipe-chat-panel.component';

@Component({
  template: '<p>Contenido de la ruta</p>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RoutePage {}

@Component({
  imports: [RouterOutlet, RecipeChatPanelComponent],
  template: '<main [class.chat-open]="chatOpen()"><router-outlet /></main><app-recipe-chat-panel [(open)]="chatOpen" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TestShell { readonly chatOpen = signal(false); }

const recipe: ChatRecipe = {
  kind: 'recipe', title: 'Seco de pollo', servings: 2,
  ingredients: [{ name: 'Pollo', quantity: 400, unit: 'g' }, { name: 'Cebolla', quantity: 2, unit: 'unidades' }],
  steps: ['Cocina el pollo completamente.'],
};

describe('Right recipe assistant drawer', () => {
  const purchased = signal<string[]>([]);
  beforeEach(async () => {
    purchased.set([]);
    await TestBed.configureTestingModule({
      imports: [TestShell],
      providers: [
        provideRouter([
          { path: 'recetas', component: RoutePage },
          { path: 'inventario', component: RoutePage },
        ]),
        { provide: PurchaseService, useValue: {
          chatPurchaseState: (row: ChatIngredientStock) => purchased().includes(row.ingredient.name) ? 'listed' : 'add',
          addChatMissing: (rows: readonly ChatIngredientStock[]) => purchased.update((names) => [...names, ...rows.map((row) => row.ingredient.name)]),
        } },
        { provide: RecipeChatService, useValue: { ask: async () => recipe } },
        { provide: FoodService, useValue: { items: signal<FoodItem[]>([]) } },
        { provide: HealthProfileService, useValue: { conditionIds: signal([]) } },
        { provide: ClockService, useValue: { now: signal(new Date()) } },
      ],
    }).compileComponents();
  });

  it('opens only when requested and remains open with its conversation across routes', async () => {
    const fixture = TestBed.createComponent(TestShell);
    const router = TestBed.inject(Router);
    fixture.detectChanges();
    await router.navigateByUrl('/recetas');
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const button = root.querySelector<HTMLButtonElement>('.launcher')!;
    const panel = root.querySelector<HTMLElement>('#recipe-chat-window')!;
    expect(panel.hasAttribute('inert')).toBe(true);
    expect(root.querySelector('main')?.classList.contains('chat-open')).toBe(false);
    button.click();
    fixture.detectChanges();
    expect(panel.hasAttribute('inert')).toBe(false);
    expect(root.querySelector('main')?.classList.contains('chat-open')).toBe(true);
    expect(button.getAttribute('aria-expanded')).toBe('true');

    panel.querySelector<HTMLButtonElement>('.examples button')!.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(panel.textContent).toContain('Seco de pollo');

    await router.navigateByUrl('/inventario');
    fixture.detectChanges();
    expect(root.querySelector('#recipe-chat-window')).toBe(panel);
    expect(panel.hasAttribute('inert')).toBe(false);
    expect(root.querySelector('main')?.classList.contains('chat-open')).toBe(true);
    expect(panel.textContent).toContain('Seco de pollo');

    panel.querySelector<HTMLButtonElement>('[aria-label="Cerrar asistente"]')!.click();
    fixture.detectChanges();
    expect(panel.hasAttribute('inert')).toBe(true);
    expect(root.querySelector('main')?.classList.contains('chat-open')).toBe(false);
    expect(button.getAttribute('aria-expanded')).toBe('false');
    button.click();
    fixture.detectChanges();
    expect(panel.hasAttribute('inert')).toBe(false);
    expect(root.querySelector('main')?.classList.contains('chat-open')).toBe(true);
    expect(panel.textContent).toContain('Seco de pollo');
  });

  it('sends one ingredient and then only the remaining ingredients to shopping', async () => {
    const fixture = TestBed.createComponent(TestShell);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    root.querySelector<HTMLButtonElement>('.launcher')!.click();
    fixture.detectChanges();
    root.querySelector<HTMLButtonElement>('.examples button')!.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(root.querySelectorAll('.purchase-one').length).toBe(2);
    root.querySelector<HTMLButtonElement>('.purchase-one')!.click();
    fixture.detectChanges();
    expect(purchased()).toEqual(['Pollo']);
    expect(root.querySelectorAll('.purchase-one').length).toBe(1);
    root.querySelector<HTMLButtonElement>('.purchase-all')!.click();
    fixture.detectChanges();
    expect(purchased()).toEqual(['Pollo', 'Cebolla']);
    expect(root.querySelector('.purchase-all')).toBeNull();
    expect(root.querySelectorAll('.purchase-feedback.listed').length).toBe(2);
  });
});
