import { Injectable, inject } from '@angular/core';
import { FoodDraft, FoodItem, FoodUse, FoodUseRecord } from '@core/models';
import { LOCATION_LABELS, SWAP_LOCATION } from '@core/data/labels';
import { remainingAfter, roundQuantity } from '@core/utils/consumption.utils';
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

  add(draft: FoodDraft, withReminder: boolean, silent = false): FoodItem {
    const now = new Date().toISOString();
    const food = this.foods.create({ ...draft, storedAt: now, createdAt: now, addedBy: this.role.profile().memberId });
    if (withReminder) this.reminders.scheduleForFood(food);
    if (!silent) this.toast.success(withReminder ? `Guardamos ${food.name} y su recordatorio de revisión.` : `Guardamos ${food.name}.`);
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

  /** Fridge ⇄ freezer. The review date stays: the person decides if it should change. */
  move(foodId: string): void {
    const current = this.foods.getById(foodId);
    const location = current && SWAP_LOCATION[current.location];
    if (!current || !location) return;
    this.foods.update(foodId, { location });
    this.toast.success(`Movimos ${current.name} al ${LOCATION_LABELS[location].toLowerCase()}. Si hace falta, ajusta su fecha de revisión al editarlo.`);
  }

  /** Takes out what was used; a food that runs out leaves the inventory with its reminders. */
  consume(uses: readonly FoodUse[]): FoodUseRecord[] {
    return uses.flatMap(({ foodId, quantity }): FoodUseRecord[] => {
      const food = this.foods.getById(foodId);
      if (!food || quantity <= 0) return [];
      const rest = remainingAfter(food.quantity, quantity);
      if (rest > 0) {
        this.foods.update(foodId, { quantity: rest });
        return [{ foodId, quantity }];
      }
      this.foods.remove(foodId);
      this.reminders.removeForFood(foodId);
      return [{ foodId, quantity: food.quantity, removed: food }];
    });
  }

  undoConsume(records: readonly FoodUseRecord[]): void {
    for (const { foodId, quantity, removed } of records) {
      const food = this.foods.getById(foodId);
      if (food) this.foods.update(foodId, { quantity: roundQuantity(food.quantity + quantity) });
      else if (removed) this.reminders.scheduleForFood(this.foods.restore(removed));
    }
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
