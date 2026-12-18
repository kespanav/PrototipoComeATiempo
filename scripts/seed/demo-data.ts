// Demo data of the app, gathered for scripts/seed-supabase.mjs (bundled with esbuild).
import { DEMO_PASSWORD, createMockAccessLog, createMockAccounts } from '../../src/app/core/data/mock-accounts';
import { createMockFoods } from '../../src/app/core/data/mock-foods';
import { createMockGameScores } from '../../src/app/core/data/mock-game-scores';
import { DEFAULT_HOUSEHOLD_NAME, createMockHousehold } from '../../src/app/core/data/mock-household';
import { createMockMealPlan, createMockShopping, createMockWaste } from '../../src/app/core/data/mock-organization';
import { createMockReminders } from '../../src/app/core/data/mock-reminders';
import { ACCOUNT_EMAIL_DOMAIN } from '../../src/app/core/utils/account-email.utils';

export function createDemoData(now: Date) {
  return {
    password: DEMO_PASSWORD,
    emailDomain: ACCOUNT_EMAIL_DOMAIN,
    householdName: DEFAULT_HOUSEHOLD_NAME,
    accounts: createMockAccounts(),
    accessLog: createMockAccessLog(now),
    /** Supabase table → rows of the household. */
    tables: {
      household_members: createMockHousehold(),
      foods: createMockFoods(now),
      reminders: createMockReminders(now),
      shopping_items: createMockShopping(now),
      meal_plan: createMockMealPlan(),
      waste_records: createMockWaste(now),
      game_scores: createMockGameScores(now),
    },
  };
}
