/** Lowercase, trimmed and without accents, for tolerant comparisons. */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

/** True when one text contains the other, ignoring case and accents. */
export function looselyMatches(a: string, b: string): boolean {
  const left = normalizeText(a);
  const right = normalizeText(b);
  return left.length > 0 && right.length > 0 && (left.includes(right) || right.includes(left));
}

export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? fullName;
}

export function initialsOf(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] ?? '?').slice(0, 2);
  return letters.toUpperCase();
}
