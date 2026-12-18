import { HealthConditionId } from './health-condition.model';

/** All the conditions, or only one. */
export type GameTopic = HealthConditionId | 'todas';

/** A word to guess. The source and the general guidance come from the condition (health-conditions.ts). */
export interface GameQuestion {
  id: string;
  condition: HealthConditionId;
  clue: string;
  answer: string;
}

export interface GameRound {
  question: GameQuestion;
  /** Letters tried, already normalized (without accents). */
  guessed: readonly string[];
  hints: number;
  result?: 'won' | 'lost';
  points: number;
}

/** One finished game, for the ranking of the household. */
export interface GameScore {
  id: string;
  memberId: string;
  score: number;
  correct: number;
  total: number;
  topic: GameTopic;
  playedAt: string;
}

export interface RankingRow {
  memberId: string;
  name: string;
  avatarColor: string;
  best: number;
  games: number;
}
