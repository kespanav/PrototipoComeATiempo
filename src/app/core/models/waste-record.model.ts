import { WasteReason } from './enums';

export interface WasteRecord {
  id: string;
  foodName: string;
  reason: WasteReason;
  date: string;
  notes?: string;
}

export interface WasteReasonTotal {
  reason: WasteReason;
  count: number;
  /** 0–100, relative to the most frequent reason. */
  percent: number;
}
