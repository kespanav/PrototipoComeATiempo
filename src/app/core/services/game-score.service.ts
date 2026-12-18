import { Injectable, computed, inject } from '@angular/core';
import { createMockGameScores } from '@core/data/mock-game-scores';
import { GameScore, RankingRow } from '@core/models';
import { HouseholdService } from './household.service';
import { BaseLocalRepository } from './storage/base-local-repository';

/** Finished games of the household: personal records and the family ranking. */
@Injectable({ providedIn: 'root' })
export class GameScoreService extends BaseLocalRepository<GameScore> {
  private readonly household = inject(HouseholdService);

  protected override get storageKey(): string {
    return 'game-scores';
  }

  /** Best game of each person, highest first; people who never played are left out. */
  readonly ranking = computed<RankingRow[]>(() => {
    const rows = new Map<string, RankingRow>();
    for (const { memberId, score } of this.items()) {
      const member = this.household.getById(memberId);
      if (!member) continue;
      const row = rows.get(memberId) ?? { memberId, name: member.name, avatarColor: member.avatarColor, best: 0, games: 0 };
      rows.set(memberId, { ...row, best: Math.max(row.best, score), games: row.games + 1 });
    }
    return [...rows.values()].sort((a, b) => b.best - a.best || a.name.localeCompare(b.name));
  });

  bestOf(memberId: string): number {
    return this.items().reduce((best, game) => (game.memberId === memberId ? Math.max(best, game.score) : best), 0);
  }

  protected override seed(): GameScore[] {
    return createMockGameScores(new Date());
  }
}
