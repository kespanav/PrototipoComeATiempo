import { GameScore } from '@core/models';
import { addDays } from '@core/utils/date.utils';

/** A few finished games, so the ranking of the demo is not empty. */
export function createMockGameScores(now: Date): GameScore[] {
  const day = (offset: number): string => addDays(now, -offset).toISOString();
  return [
    { id: 'g-1', memberId: 'm-maria', score: 1180, correct: 5, total: 5, topic: 'todas', playedAt: day(1) },
    { id: 'g-2', memberId: 'm-luis', score: 905, correct: 4, total: 5, topic: 'todas', playedAt: day(2) },
    { id: 'g-3', memberId: 'm-ana', score: 640, correct: 3, total: 4, topic: 'anemia', playedAt: day(2) },
    { id: 'g-4', memberId: 'm-maria', score: 720, correct: 4, total: 4, topic: 'diabetes', playedAt: day(4) },
    { id: 'g-5', memberId: 'm-luis', score: 410, correct: 2, total: 5, topic: 'todas', playedAt: day(6) },
  ];
}
