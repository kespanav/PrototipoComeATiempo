import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, RouterOutlet, provideRouter } from '@angular/router';
import { ChatRecipe, FoodItem } from '@core/models';
import { ClockService } from '@core/services/clock.service';
import { FoodService } from '@core/services/food.service';
import { HealthProfileService } from '@core/services/health-profile.service';
import { RecipeChatService } from '@core/services/recipe-chat.service';
import { RecipeChatPanelComponent } from './recipe-chat-panel.component';

@Component({
  template: '<p>Contenido de la ruta</p>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RoutePage {}

@Component({
  imports: [RouterOutlet, RecipeChatPanelComponent],
  template: '<router-outlet /><app-recipe-chat-panel />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TestShell {}

const recipe: ChatRecipe = {
  kind: 'recipe', title: 'Seco de pollo', servings: 2,
  ingredients: [{ name: 'Pollo', quantity: 400, unit: 'g' }],
  steps: ['Cocina el pollo completamente.'],
};

describe('Floating recipe assistant', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestShell],
      providers: [
        provideRouter([
          { path: 'recetas', component: RoutePage },
          { path: 'inventario', component: RoutePage },
        ]),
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
    expect(panel.hidden).toBe(true);
    button.click();
    fixture.detectChanges();
    expect(panel.hidden).toBe(false);
    expect(button.getAttribute('aria-expanded')).toBe('true');

    panel.querySelector<HTMLButtonElement>('.examples button')!.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(panel.textContent).toContain('Seco de pollo');

    await router.navigateByUrl('/inventario');
    fixture.detectChanges();
    expect(root.querySelector('#recipe-chat-window')).toBe(panel);
    expect(panel.hidden).toBe(false);
    expect(panel.textContent).toContain('Seco de pollo');

    panel.querySelector<HTMLButtonElement>('[aria-label="Cerrar asistente"]')!.click();
    fixture.detectChanges();
    expect(panel.hidden).toBe(true);
    expect(button.getAttribute('aria-expanded')).toBe('false');
    button.click();
    fixture.detectChanges();
    expect(panel.hidden).toBe(false);
    expect(panel.textContent).toContain('Seco de pollo');
  });
});
