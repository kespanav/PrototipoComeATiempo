import { addDays, addHours, startOfDay } from './date.utils';
import { getReviewStatus, reviewHint } from './review-status.utils';

describe('getReviewStatus', () => {
  const now = new Date(2026, 11, 11, 15, 0);
  const old = addDays(now, -5).toISOString();
  const review = (days: number): string => startOfDay(addDays(now, days)).toISOString();

  it('is "pendiente-revision" when the review date already passed', () => {
    expect(getReviewStatus({ reviewDate: review(0), createdAt: old }, now)).toBe('pendiente-revision');
  });

  it('is "nuevo" when registered less than 24 h ago', () => {
    expect(getReviewStatus({ reviewDate: review(5), createdAt: addHours(now, -2).toISOString() }, now)).toBe('nuevo');
  });

  it('is "revision-proxima" when the review is within 2 days', () => {
    expect(getReviewStatus({ reviewDate: review(2), createdAt: old }, now)).toBe('revision-proxima');
  });

  it('is "al-dia" when the review is more than 2 days away', () => {
    expect(getReviewStatus({ reviewDate: review(3), createdAt: old }, now)).toBe('al-dia');
  });
});

describe('reviewHint', () => {
  const now = new Date(2026, 11, 11, 15, 0);

  it('uses friendly relative texts', () => {
    expect(reviewHint(startOfDay(now).toISOString(), now)).toBe('Revisar hoy');
    expect(reviewHint(addDays(now, 1).toISOString(), now)).toBe('Revisar mañana');
    expect(reviewHint(addDays(now, -3).toISOString(), now)).toBe('Revisión pendiente desde hace 3 días');
  });
});
