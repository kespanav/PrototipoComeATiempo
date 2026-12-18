import { Injectable, computed, inject, signal } from '@angular/core';
import { CONDITION_BY_ID } from '@core/data/health-conditions';
import { GAME_QUESTIONS, WORDS_PER_GAME } from '@core/data/game-questions';
import { GameRound, GameScore, GameTopic } from '@core/models';
import { cellsOf, hiddenLetter, isSolved, MAX_MISTAKES, mistakesOf, normalizeLetter, pickQuestions, pointsFor } from '@core/utils/hangman.utils';
import { GameScoreService } from './game-score.service';
import { RoleService } from './role.service';

export type GamePhase = 'menu' | 'playing' | 'finished';

export interface GameSummary {
  game: GameScore;
  previousBest: number;
  newRecord: boolean;
}

/** One game of the hangman: words, letters, points and saving the result for the ranking. */
@Injectable({ providedIn: 'root' })
export class GameService {
  private readonly scores = inject(GameScoreService);
  private readonly role = inject(RoleService);

  private readonly words = signal<GameRound['question'][]>([]);
  readonly phase = signal<GamePhase>('menu');
  readonly topic = signal<GameTopic>('todas');
  readonly index = signal(0);
  readonly round = signal<GameRound | null>(null);
  readonly score = signal(0);
  readonly streak = signal(0);
  readonly correct = signal(0);
  readonly summary = signal<GameSummary | null>(null);

  readonly total = computed(() => this.words().length);
  readonly mistakes = computed(() => {
    const round = this.round();
    return round ? mistakesOf(round) : 0;
  });
  readonly cells = computed(() => {
    const round = this.round();
    return round ? cellsOf(round.question.answer, round.guessed, round.result === 'lost') : [];
  });
  readonly condition = computed(() => {
    const round = this.round();
    return round ? CONDITION_BY_ID[round.question.condition] : null;
  });
  readonly isLast = computed(() => this.index() + 1 >= this.total());

  start(topic: GameTopic): void {
    this.topic.set(topic);
    this.words.set(pickQuestions(GAME_QUESTIONS, topic, WORDS_PER_GAME));
    this.score.set(0);
    this.streak.set(0);
    this.correct.set(0);
    this.summary.set(null);
    this.openRound(0);
    this.phase.set('playing');
  }

  /** Tries a letter; does nothing when the word is over or the letter was already used. */
  guess(letter: string): void {
    const round = this.round();
    const normalized = normalizeLetter(letter);
    if (!round || round.result || round.guessed.includes(normalized)) return;
    this.settle({ ...round, guessed: [...round.guessed, normalized] });
  }

  /** Shows one hidden letter, for a few points. Not available on the last letter. */
  hint(): void {
    const round = this.round();
    const letter = round && !round.result ? hiddenLetter(round) : undefined;
    if (!round || !letter || this.hintsLeft() === 0) return;
    this.settle({ ...round, guessed: [...round.guessed, letter], hints: round.hints + 1 });
  }

  /** Hints only while at least two different letters are still hidden. */
  readonly hintsLeft = computed(() => {
    const round = this.round();
    if (!round || round.result) return 0;
    const hidden = new Set(this.cells().filter((cell) => !cell.shown).map((cell) => normalizeLetter(cell.letter)));
    return hidden.size > 1 ? 1 : 0;
  });

  next(): void {
    if (this.isLast()) this.finish();
    else this.openRound(this.index() + 1);
  }

  backToMenu(): void {
    this.round.set(null);
    this.phase.set('menu');
  }

  private openRound(index: number): void {
    this.index.set(index);
    this.round.set({ question: this.words()[index], guessed: [], hints: 0, points: 0 });
  }

  private settle(round: GameRound): void {
    if (isSolved(round)) {
      const streak = this.streak() + 1;
      const points = pointsFor(mistakesOf(round), round.hints, streak);
      this.streak.set(streak);
      this.correct.update((value) => value + 1);
      this.score.update((value) => value + points);
      this.round.set({ ...round, result: 'won', points });
    } else if (mistakesOf(round) >= MAX_MISTAKES) {
      this.streak.set(0);
      this.round.set({ ...round, result: 'lost' });
    } else {
      this.round.set(round);
    }
  }

  private finish(): void {
    const memberId = this.role.profile().memberId;
    const previousBest = this.scores.bestOf(memberId);
    const game = this.scores.create({
      memberId,
      score: this.score(),
      correct: this.correct(),
      total: this.total(),
      topic: this.topic(),
      playedAt: new Date().toISOString(),
    });
    this.summary.set({ game, previousBest, newRecord: game.score > previousBest });
    this.round.set(null);
    this.phase.set('finished');
  }
}
