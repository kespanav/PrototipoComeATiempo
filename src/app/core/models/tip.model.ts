import { TipCategory } from './enums';

export interface Tip {
  id: string;
  title: string;
  summary: string;
  body: string;
  category: TipCategory;
  icon: string;
  sourceName: string;
  sourceUrl: string;
}
