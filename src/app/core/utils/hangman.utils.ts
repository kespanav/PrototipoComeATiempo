import { GameQuestion, GameRound, GameTopic } from '@core/models';

/** Mistakes allowed per word: one per part of the figure. */
export const MAX_MISTAKES = 6;
export const HINT_COST = 30;
/** Letters of the on-screen keyboard, in alphabetical order (easier to find than QWERTY). */
export const ALPHABET: readonly string[] = [...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'];

export interface LetterCell {
  letter: string;
  shown: boolean;
  /** Shown only because the word was lost. */
  missed: boolean;
  /** Spaces and punctuation are always visible and are not guessed. */
  isLetter: boolean;
}

/** Upper case without accents; the Ñ is its own letter. */
export function normalizeLetter(letter: string): string {
  const upper = letter.toUpperCase();
  return upper === 'Ñ' ? upper : upper.normalize('NFD').replace(/[̀-ͯ]/g, '');
}

export function isGuessable(letter: string): boolean {
  return /^[A-ZÑ]$/.test(normalizeLetter(letter));
}

function lettersOf(answer: string): Set<string> {
  return new Set([...answer].filter(isGuessable).map(normalizeLetter));
}

export function cellsOf(answer: string, guessed: readonly string[], revealAll = false): LetterCell[] {
  return [...answer.toUpperCase()].map((letter) => {
    const isLetter = isGuessable(letter);
    const found = !isLetter || guessed.includes(normalizeLetter(letter));
    return { letter, isLetter, shown: found || revealAll, missed: !found && revealAll };
  });
}

export function mistakesOf({ question, guessed }: Pick<GameRound, 'question' | 'guessed'>): number {
  const letters = lettersOf(question.answer);
  return guessed.filter((letter) => !letters.has(letter)).length;
}

export function isSolved({ question, guessed }: Pick<GameRound, 'question' | 'guessed'>): boolean {
  return [...lettersOf(question.answer)].every((letter) => guessed.includes(letter));
}

/** A letter of the word still hidden, for the hint; undefined when none is left. */
export function hiddenLetter({ question, guessed }: Pick<GameRound, 'question' | 'guessed'>, random = Math.random): string | undefined {
  const hidden = [...lettersOf(question.answer)].filter((letter) => !guessed.includes(letter));
  return hidden[Math.floor(random() * hidden.length)];
}

/** 100 per word, plus 20 per mistake left and 25 per word of streak; each hint costs 30. */
export function pointsFor(mistakes: number, hints: number, streak: number): number {
  return Math.max(10, 100 + (MAX_MISTAKES - mistakes) * 20 + Math.max(0, streak - 1) * 25 - hints * HINT_COST);
}

/** Random words of the topic, without repeating. */
export function pickQuestions(all: readonly GameQuestion[], topic: GameTopic, count: number, random = Math.random): GameQuestion[] {
  const pool = all.filter(({ condition }) => topic === 'todas' || condition === topic);
  const shuffled = pool.map((question) => ({ question, order: random() })).sort((a, b) => a.order - b.order);
  return shuffled.slice(0, count).map(({ question }) => question);
}
