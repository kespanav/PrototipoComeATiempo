/** Short unique id. Works without a secure context (e.g. opened from a phone on the LAN). */
export function createId(prefix = 'id'): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}${random}`;
}
