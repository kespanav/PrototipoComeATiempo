import { Injectable, computed } from '@angular/core';
import { createMockAccessLog } from '@core/data/mock-accounts';
import { AccessEndReason, AccessRecord } from '@core/models';
import { isOpen } from '@core/utils/access.utils';
import { BaseLocalRepository } from './storage/base-local-repository';

const MAX_RECORDS = 300;

/** When each person came in and left. An open record is an open session. */
@Injectable({ providedIn: 'root' })
export class AccessLogService extends BaseLocalRepository<AccessRecord> {
  protected override get storageKey(): string {
    return 'access-log';
  }

  readonly history = computed(() => [...this.items()].sort((a, b) => b.startedAt.localeCompare(a.startedAt)));

  protected override seed(): AccessRecord[] {
    return createMockAccessLog(new Date());
  }

  start(accountId: string, userName: string): AccessRecord {
    const now = new Date().toISOString();
    if (this.items().length >= MAX_RECORDS) this.commit(this.items().slice(1 - MAX_RECORDS));
    return this.create({ accountId, userName, startedAt: now, lastSeenAt: now });
  }

  touch(id: string): void {
    this.update(id, { lastSeenAt: new Date().toISOString() });
  }

  end(id: string, endReason: AccessEndReason): void {
    this.endWhere((record) => record.id === id, endReason);
  }

  /** Closes every open session of an account, except the one given. Returns how many. */
  endAllOf(accountId: string, endReason: AccessEndReason, exceptId?: string): number {
    return this.endWhere((record) => record.accountId === accountId && record.id !== exceptId, endReason);
  }

  private endWhere(matches: (record: AccessRecord) => boolean, endReason: AccessEndReason): number {
    const endedAt = new Date().toISOString();
    const open = this.items().filter((record) => isOpen(record) && matches(record));
    if (open.length > 0) this.commit(this.items().map((record) => (open.includes(record) ? { ...record, endedAt, endReason } : record)));
    return open.length;
  }
}
