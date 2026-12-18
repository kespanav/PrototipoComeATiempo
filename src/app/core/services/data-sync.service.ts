import { Injectable, inject } from '@angular/core';
import { AccessLogService } from './access-log.service';
import { AccountService } from './account.service';
import { FoodService } from './food.service';
import { GameScoreService } from './game-score.service';
import { HealthProfileService } from './health-profile.service';
import { HouseholdService } from './household.service';
import { MusicLibraryService } from './music-library.service';
import { MealPlanService } from './meal-plan.service';
import { RecipePreparationService } from './recipe-preparation.service';
import { ReminderService } from './reminder.service';
import { ShoppingListService } from './shopping-list.service';
import { ToastService } from './toast.service';
import { WasteService } from './waste.service';
import { BaseLocalRepository } from './storage/base-local-repository';
import { RemoteTable } from './storage/remote-table';
import { SupabaseService } from './storage/supabase.service';

/**
 * With Supabase: after the login, connects every repository to its table and disconnects them when
 * the person leaves. What each one receives depends on the permissions of the table (RLS).
 */
@Injectable({ providedIn: 'root' })
export class DataSyncService {
  private readonly supabase = inject(SupabaseService);
  private readonly toast = inject(ToastService);
  private readonly household = inject(HouseholdService);
  private readonly health = inject(HealthProfileService);
  private readonly music = inject(MusicLibraryService);
  /** Tables without a household column: Row Level Security alone chooses the rows. */
  private readonly shared: readonly [BaseLocalRepository<{ id: string }>, string][] = [
    [inject(AccountService), 'accounts'],
    [inject(AccessLogService), 'access_log'],
  ];
  private readonly ofHousehold: readonly [BaseLocalRepository<{ id: string }>, string][] = [
    [this.household, 'household_members'],
    [inject(FoodService), 'foods'],
    [inject(ReminderService), 'reminders'],
    [inject(ShoppingListService), 'shopping_items'],
    [inject(MealPlanService), 'meal_plan'],
    [inject(WasteService), 'waste_records'],
    [inject(RecipePreparationService), 'prepared_recipes'],
  ];
  /** Added later: while its table is missing in Supabase, the rest of the app keeps working. */
  private readonly optional: readonly [BaseLocalRepository<{ id: string }>, string][] = [[inject(GameScoreService), 'game_scores']];

  /** Loads everything the person can see. Throws when Supabase does not answer. */
  async connect(userId: string): Promise<void> {
    this.disconnect();
    const { data, error } = await this.supabase.client.rpc('app_household');
    if (error) throw error;
    const householdId = typeof data === 'string' ? data : null;
    this.supabase.userId.set(userId);
    this.supabase.householdId.set(householdId);
    await Promise.all([
      ...this.shared.map(([repository, table]) => repository.connect(this.table(table, null))),
      ...this.ofHousehold.map(([repository, table]) => repository.connect(this.table(table, householdId))),
      ...this.optional.map(([repository, table]) => repository.connect(this.table(table, householdId)).catch(() => undefined)),
      this.household.connectName(),
      this.health.connect(),
      this.music.connect().catch(() => undefined),
    ]);
  }

  disconnect(): void {
    [...this.shared, ...this.ofHousehold, ...this.optional].forEach(([repository]) => repository.disconnect());
    this.health.disconnect();
    this.music.disconnect();
    this.supabase.userId.set(null);
    this.supabase.householdId.set(null);
  }

  private table<T extends { id: string }>(table: string, householdId: string | null): RemoteTable<T> {
    return new RemoteTable<T>(this.supabase.client, { table, householdId, onError: () => this.warn() });
  }

  private warn(): void {
    this.toast.show('No pudimos guardar el último cambio en la nube. Revisa tu conexión y recarga la página.', 'warning', 8000);
  }
}
