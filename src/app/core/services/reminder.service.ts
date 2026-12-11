import { Injectable, computed, inject } from '@angular/core';
import { createMockReminders } from '@core/data/mock-reminders';
import { FoodItem, Reminder } from '@core/models';
import { addDays, atTime, startOfDay } from '@core/utils/date.utils';
import { BaseLocalRepository } from './storage/base-local-repository';
import { ClockService } from './clock.service';

/** Review reminders. They invite to check a food; they never certify it. */
@Injectable({ providedIn: 'root' })
export class ReminderService extends BaseLocalRepository<Reminder> {
  private readonly clock = inject(ClockService);

  protected override get storageKey(): string {
    return 'reminders';
  }

  /** Open reminders due today, overdue or within the next 2 days. */
  readonly due = computed(() => {
    const limit = startOfDay(addDays(this.clock.now(), 3)).toISOString();
    return this.items().filter((r) => !r.done && r.remindAt < limit);
  });
  readonly dueCount = computed(() => this.due().length);

  /** Open reminders whose time has already arrived. */
  readonly overdue = computed(() => {
    const now = this.clock.now().toISOString();
    return this.items().filter((r) => !r.done && r.remindAt <= now);
  });

  protected override seed(): Reminder[] {
    return createMockReminders(new Date());
  }

  markDone(id: string): void {
    this.update(id, { done: true });
  }

  /** Moves the reminder one day later and reopens it. */
  postpone(id: string): void {
    const reminder = this.getById(id);
    if (!reminder) return;
    const base = new Date(Math.max(new Date(reminder.remindAt).getTime(), Date.now()));
    this.update(id, { remindAt: addDays(base, 1).toISOString(), done: false });
  }

  /** Creates or moves the open reminder of a food to its review date (9:00). */
  scheduleForFood(food: FoodItem): void {
    // TODO(supabase): the backend will also e-mail this reminder.
    const remindAt = atTime(new Date(food.reviewDate), 9).toISOString();
    const open = this.items().find((r) => r.foodId === food.id && !r.done);
    if (open) {
      this.update(open.id, { remindAt, title: `Revisar ${food.name}` });
      return;
    }
    this.create({ foodId: food.id, title: `Revisar ${food.name}`, remindAt, done: false, createdAt: new Date().toISOString() });
  }

  completeForFood(foodId: string): void {
    this.items()
      .filter((r) => r.foodId === foodId && !r.done)
      .forEach((r) => this.markDone(r.id));
  }

  removeForFood(foodId: string): void {
    this.removeWhere((r) => r.foodId === foodId);
  }

  forFood(foodId: string): Reminder[] {
    return this.items().filter((r) => r.foodId === foodId);
  }
}
