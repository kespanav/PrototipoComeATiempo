import { WASTE_REASONS, WasteReasonTotal, WasteRecord } from '@core/models';

export function recordsOfMonth(records: readonly WasteRecord[], now: Date): WasteRecord[] {
  return records.filter((record) => {
    const date = new Date(record.date);
    return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
  });
}

export function totalsByReason(records: readonly WasteRecord[]): WasteReasonTotal[] {
  const counts = WASTE_REASONS.map((reason) => ({
    reason,
    count: records.filter((record) => record.reason === reason).length,
  }));
  const max = Math.max(1, ...counts.map((item) => item.count));
  return counts.map((item) => ({ ...item, percent: Math.round((item.count / max) * 100) }));
}
