import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { END_REASON_LABELS } from '@core/data/access-labels';
import { AccessRecord } from '@core/models';
import { formatDuration, isOnline } from '@core/utils/access.utils';
import { formatDateTime } from '@core/utils/date.utils';

/** One entry of the access log: who, when they came in, when they left and how. */
@Component({
  selector: 'app-access-row',
  templateUrl: './access-row.component.html',
  styleUrl: './access-row.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccessRowComponent {
  readonly record = input.required<AccessRecord>();
  readonly now = input.required<Date>();
  /** Session of the administrator who is looking at the list. */
  readonly isMine = input(false);
  readonly closed = output<void>();

  protected readonly view = computed(() => {
    const record = this.record();
    const time = (date: string): string => formatDateTime(new Date(date));
    const online = isOnline(record, this.now());
    return {
      cameIn: time(record.startedAt),
      left: record.endedAt ? time(record.endedAt) : 'Sin cerrar',
      duration: formatDuration(record.startedAt, record.endedAt ?? record.lastSeenAt),
      state: record.endReason ? END_REASON_LABELS[record.endReason] : online ? 'Conectado ahora' : `Última actividad: ${time(record.lastSeenAt)}`,
    };
  });
}
