import { GameQuestion } from '@core/models';
import { cellsOf, hiddenLetter, isSolved, mistakesOf, normalizeLetter, pickQuestions, pointsFor } from './hangman.utils';

const question: GameQuestion = { id: 'q', condition: 'colesterol', clue: 'Pista', answer: 'Fréjoles' };

describe('hangman utils', () => {
  it('ignores accents but keeps the Ñ', () => {
    expect(normalizeLetter('é')).toBe('E');
    expect(normalizeLetter('ñ')).toBe('Ñ');
  });

  it('shows the letters found, also the accented ones', () => {
    const cells = cellsOf(question.answer, ['E']);
    expect(cells.filter((cell) => cell.shown).map((cell) => cell.letter)).toEqual(['É', 'E']);
  });

  it('marks the missing letters when the word is lost', () => {
    const cells = cellsOf('Sal', ['S'], true);
    expect(cells.map((cell) => cell.missed)).toEqual([false, true, true]);
  });

  it('counts only the letters that are not in the word as mistakes', () => {
    expect(mistakesOf({ question, guessed: ['F', 'X', 'Z', 'E'] })).toBe(2);
  });

  it('knows when the word is complete', () => {
    expect(isSolved({ question, guessed: [...'FREJOLS'] })).toBe(true);
    expect(isSolved({ question, guessed: [...'FREJOL'] })).toBe(false);
  });

  it('gives a hidden letter as a hint', () => {
    expect(hiddenLetter({ question, guessed: [...'FREJOL'] })).toBe('S');
  });

  it('rewards the mistakes left and the streak, and charges the hints', () => {
    expect(pointsFor(0, 0, 1)).toBe(220);
    expect(pointsFor(6, 0, 1)).toBe(100);
    expect(pointsFor(0, 1, 3)).toBe(240);
  });

  it('picks words of the topic without repeating', () => {
    const all = [question, { ...question, id: 'a', condition: 'anemia' as const }, { ...question, id: 'b' }];
    const picked = pickQuestions(all, 'colesterol', 5);
    expect(picked.map(({ id }) => id).sort()).toEqual(['b', 'q']);
  });
});
