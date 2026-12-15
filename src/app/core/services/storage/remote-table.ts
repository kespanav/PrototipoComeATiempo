import { RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';

type Row = { id: string; data: Record<string, unknown> };

/** A change made on another device (or the echo of our own). */
export interface RemoteChange<T> {
  saved?: T;
  removedId?: string;
}

export interface RemoteTableOptions {
  table: string;
  /** Added to new rows and used to hear only about this household. Empty for other tables. */
  householdId: string | null;
  onError: () => void;
}

/**
 * One Supabase table seen as a list: loads it, saves the differences of each change in order and
 * tells about the changes made elsewhere. Row Level Security decides which rows it gets.
 */
export class RemoteTable<T extends { id: string }> {
  private channel?: RealtimeChannel;
  private pending: Promise<void> = Promise.resolve();

  constructor(
    private readonly client: SupabaseClient,
    private readonly options: RemoteTableOptions,
  ) {}

  async load(): Promise<T[]> {
    const { data, error } = await this.client.from(this.options.table).select('id, data');
    if (error) throw error;
    return (data as Row[]).map((row) => toItem<T>(row));
  }

  listen(onChange: (change: RemoteChange<T>) => void): void {
    const { table, householdId } = this.options;
    const filter = householdId ? { filter: `household_id=eq.${householdId}` } : {};
    this.channel = this.client
      .channel(`come-a-tiempo:${table}`)
      .on<Row>('postgres_changes', { event: '*', schema: 'public', table, ...filter }, (payload) =>
        onChange(payload.eventType === 'DELETE' ? { removedId: payload.old.id } : { saved: toItem<T>(payload.new) }),
      )
      .subscribe();
  }

  /** Saves what changed between two versions of the list, after the previous changes. */
  save(previous: readonly T[], next: readonly T[]): void {
    const before = new Map(previous.map((item) => [item.id, item]));
    const kept = new Set(next.map(({ id }) => id));
    const added = next.filter((item) => !before.has(item.id));
    const changed = next.filter((item) => before.has(item.id) && before.get(item.id) !== item);
    const removed = previous.filter(({ id }) => !kept.has(id)).map(({ id }) => id);
    this.pending = this.pending.then(() => this.write(added, changed, removed)).catch(() => this.options.onError());
  }

  /** Resolves when every change was sent. */
  saved(): Promise<void> {
    return this.pending;
  }

  close(): void {
    if (this.channel) void this.client.removeChannel(this.channel);
    this.channel = undefined;
  }

  private async write(added: T[], changed: T[], removed: string[]): Promise<void> {
    const { table, householdId } = this.options;
    const household = householdId ? { household_id: householdId } : {};
    const results = await Promise.all([
      ...(added.length > 0 ? [this.client.from(table).insert(added.map((item) => ({ ...household, ...toRow(item) })))] : []),
      ...changed.map((item) => this.client.from(table).update({ data: toRow(item).data }).eq('id', item.id)),
      ...(removed.length > 0 ? [this.client.from(table).delete().in('id', removed)] : []),
    ]);
    if (results.some(({ error }) => error)) throw new Error(`No se guardó ${table}`);
  }
}

function toItem<T>(row: Row): T {
  return { ...row.data, id: row.id } as T;
}

function toRow<T extends { id: string }>({ id, ...data }: T): Row {
  return { id, data };
}
