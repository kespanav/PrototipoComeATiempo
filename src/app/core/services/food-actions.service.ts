import { Injectable, inject } from '@angular/core';
import { FoodDraft, FoodItem } from '@core/models';
import { addDays, startOfDay } from '@core/utils/date.utils';
import { FoodService } from './food.service';
import { ReminderService } from './reminder.service';
import { RoleService } from './role.service';
import { ToastService } from './toast.service';

/** Use cases that touch foods and their reminders together. */
@Injectable({ providedIn: 'root' })
export class FoodActionsService {
  private readonly foods = inject(FoodService);
  private readonly reminders = inject(ReminderService);
  private readonly role = inject(RoleService);
  private readonly toast = inject(ToastService);

  add(draft: FoodDraft, withReminder: boolean): FoodItem {
    const now = new Date().toISOString();
    const food = this.foods.create({ ...draft, storedAt: now, createdAt: now, addedBy: this.role.demoUser().memberId });
    if (withReminder) this.reminders.scheduleForFood(food);
    this.toast.success(withReminder ? `Guardamos ${food.name} y su recordatorio de revisión.` : `Guardamos ${food.name}.`);
    return food;
  }

  edit(id: string, draft: FoodDraft, withReminder: boolean): FoodItem | undefined {
    const food = this.foods.update(id, draft);
    if (food && withReminder) this.reminders.scheduleForFood(food);
    if (food) this.toast.success(`Actualizamos ${food.name}.`);
    return food;
  }

  /** The user checked the food: close its reminders and invite to look again tomorrow. */
  markReviewed(foodId: string): void {
    const nextReview = startOfDay(addDays(new Date(), 1)).toISOString();
    const food = this.foods.update(foodId, { reviewDate: nextReview });
    this.reminders.completeForFood(foodId);
    if (food) this.toast.success(`Marcaste ${food.name} como revisado. Te invitaremos a revisarlo de nuevo mañana.`);
  }

  delete(foodId: string, silent = false): void {
    const food = this.foods.getById(foodId);
    if (!food) return;
    if (!this.role.canDeleteFood(food.addedBy)) {
      this.toast.show('Solo puedes eliminar los alimentos que tú registraste.', 'warning');
      return;
    }
    this.foods.remove(foodId);
    this.reminders.removeForFood(foodId);
    if (!silent) this.toast.success(`Eliminamos ${food.name} del inventario.`);
  }
}
