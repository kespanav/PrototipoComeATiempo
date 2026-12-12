import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AccessRecord } from '@core/models';
import { AccessLogService } from '@core/services/access-log.service';
import { AuthService } from '@core/services/auth.service';
import { ClockService } from '@core/services/clock.service';
import { ToastService } from '@core/services/toast.service';
import { isOpen } from '@core/utils/access.utils';
import { ConfirmDialogComponent, EmptyStateComponent, PageHeaderComponent } from '@shared/components';
import { AccessRowComponent } from '../../components/access-row/access-row.component';

const PAGE_SIZE = 25;

@Component({
  selector: 'app-access-log',
  imports: [PageHeaderComponent, EmptyStateComponent, ConfirmDialogComponent, AccessRowComponent],
  templateUrl: './access-log.component.html',
  styleUrl: './access-log.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccessLogComponent {
  private readonly accessLog = inject(AccessLogService);
  private readonly toast = inject(ToastService);
  protected readonly now = inject(ClockService).now;
  protected readonly mySession = inject(AuthService).session;

  protected readonly accountId = signal('');
  protected readonly onlyOpen = signal(false);
  protected readonly limit = signal(PAGE_SIZE);
  protected readonly toClose = signal<AccessRecord | null>(null);

  /** Everyone in the history, also accounts that were deleted. */
  protected readonly people = computed(() => {
    const names = new Map<string, string>();
    for (const { accountId, userName } of this.accessLog.history()) if (!names.has(accountId)) names.set(accountId, userName);
    return [...names].map(([id, name]) => ({ id, name }));
  });
  protected readonly records = computed(() =>
    this.accessLog.history().filter((record) => (!this.accountId() || record.accountId === this.accountId()) && (!this.onlyOpen() || isOpen(record))),
  );
  protected readonly visible = computed(() => this.records().slice(0, this.limit()));

  protected choosePerson(event: Event): void {
    this.accountId.set((event.target as HTMLSelectElement).value);
  }

  protected showMore(): void {
    this.limit.update((limit) => limit + PAGE_SIZE);
  }

  protected close(): void {
    const record = this.toClose();
    this.toClose.set(null);
    if (!record) return;
    this.accessLog.end(record.id, 'closed-by-admin');
    this.toast.success(`Cerramos la sesión de ${record.userName}.`);
  }
}
