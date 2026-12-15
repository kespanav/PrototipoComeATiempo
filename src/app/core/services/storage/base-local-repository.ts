import { Signal, inject, signal } from '@angular/core';
import { createId } from '@core/utils/id.utils';
import { Repository } from './repository.interface';
import { LocalStorageService } from './local-storage.service';
import { RemoteChange, RemoteTable } from './remote-table';
import { USE_SUPABASE } from './supabase.service';

/**
 * Generic repository kept as a signal.
 * - Without Supabase it is persisted in localStorage and starts with `seed()` the first time.
 * - With Supabase it starts empty and, after the login, `DataSyncService` connects it to its table:
 *   every change is saved there and the changes of other devices arrive by themselves.
 * Subclasses provide `storageKey` (a getter, so it exists while the base constructor runs).
 */
export abstract class BaseLocalRepository<T extends { id: string }> implements Repository<T> {
  protected abstract readonly storageKey: string;

  private readonly storage = inject(LocalStorageService);
  private readonly local = !inject(USE_SUPABASE);
  private readonly state = signal<readonly T[]>([]);
  private remote?: RemoteTable<T>;

  readonly items: Signal<readonly T[]> = this.state.asReadonly();

  constructor() {
    if (!this.local) return;
    this.state.set(this.load());
    this.watchOtherTabs();
  }

  protected abstract seed(): T[];

  /** Adapts data saved by an earlier version of the app. */
  protected upgrade(items: T[]): T[] {
    return items;
  }

  getAll(): readonly T[] {
    return this.state();
  }

  getById(id: string): T | undefined {
    return this.state().find((item) => item.id === id);
  }

  create(data: Omit<T, 'id'>): T {
    const item = { ...data, id: createId(this.storageKey) } as T;
    this.commit([...this.state(), item]);
    return item;
  }

  update(id: string, changes: Partial<Omit<T, 'id'>>): T | undefined {
    let updated: T | undefined;
    this.commit(
      this.state().map((item) => {
        if (item.id !== id) return item;
        updated = { ...item, ...changes };
        return updated;
      }),
    );
    return updated;
  }

  remove(id: string): void {
    this.removeWhere((item) => item.id === id);
  }

  /** Restores the demo data. */
  reset(): void {
    this.commit(this.seed());
  }

  /** From now on the list is the one of the Supabase table. Throws when it cannot be read. */
  async connect(remote: RemoteTable<T>): Promise<void> {
    this.disconnect();
    this.remote = remote;
    this.state.set(this.upgrade(await remote.load()));
    remote.listen((change) => this.applyRemote(change));
  }

  /** After leaving: nothing of the household stays on the screen. */
  disconnect(): void {
    this.remote?.close();
    this.remote = undefined;
    if (!this.local) this.state.set([]);
  }

  /** Resolves when the last changes reached Supabase. */
  saved(): Promise<void> {
    return this.remote?.saved() ?? Promise.resolve();
  }

  protected removeWhere(predicate: (item: T) => boolean): void {
    this.commit(this.state().filter((item) => !predicate(item)));
  }

  protected commit(items: readonly T[]): void {
    const previous = this.state();
    this.state.set(items);
    if (this.remote) this.remote.save(previous, items);
    else if (this.local) this.storage.write(this.storageKey, items);
  }

  private applyRemote({ saved, removedId }: RemoteChange<T>): void {
    const items = this.state();
    if (removedId) this.state.set(items.filter(({ id }) => id !== removedId));
    if (!saved) return;
    const [item] = this.upgrade([saved]);
    const index = items.findIndex(({ id }) => id === item.id);
    this.state.set(index === -1 ? [...items, item] : items.map((current, i) => (i === index ? item : current)));
  }

  private watchOtherTabs(): void {
    this.storage.onExternalChange(this.storageKey, () => this.state.set(this.load()));
  }

  private load(): readonly T[] {
    const stored = this.storage.read<T[]>(this.storageKey);
    if (stored) return this.upgrade(stored);
    const seeded = this.seed();
    this.storage.write(this.storageKey, seeded);
    return seeded;
  }
}
