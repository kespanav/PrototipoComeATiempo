import { Pipe, PipeTransform } from '@angular/core';
import { calendarDayDiff } from '@core/utils/date.utils';

/** "hoy", "mañana", "ayer", "hace 2 días", "en 3 días". */
@Pipe({ name: 'relativeDate' })
export class RelativeDatePipe implements PipeTransform {
  transform(value: string | Date | null | undefined, now: Date = new Date()): string {
    if (!value) return '';
    const days = calendarDayDiff(new Date(value), now);
    if (days === 0) return 'hoy';
    if (days === 1) return 'mañana';
    if (days === -1) return 'ayer';
    return days < 0 ? `hace ${-days} días` : `en ${days} días`;
  }
}
