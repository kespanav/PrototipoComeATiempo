import { Signal, inject, signal } from '@angular/core';
import { createId } from '@core/utils/id.utils';
import { Repository } from './repository.interface';
import { LocalStorageService } from './local-storage.service';

/**
 * Generic repository persisted in localStorage.
 * Subclasses provide `storageKey` (implemented as a getter so it is available
 * while the base constructor loads the data) and `seed()` with demo data used
 * the first time the app runs.
 */
export abstract class BaseLocalRepository<T extends { id: string }> implements Repository<T> {
  protected abstract readonly storageKey: string;

  private readonly storage = inject(LocalStorageService);
  private readonly state = signal<readonly T[]>([]);

  readonly items: Signal<readonly T[]> = this.state.asReadonly();

  constructor() {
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

  protected removeWhere(predicate: (item: T) => boolean): void {
    this.commit(this.state().filter((item) => !predicate(item)));
  }

  protected commit(items: readonly T[]): void {
    this.state.set(items);
    // TODO(supabase): replace with insert/update/delete calls in BaseSupabaseRepository.
    this.storage.write(this.storageKey, items);
  }

  private watchOtherTabs(): void {
    this.storage.onExternalChange(this.storageKey, () => this.state.set(this.load()));
  }

  private load(): readonly T[] {
    // TODO(supabase): load rows from the household's table instead of localStorage.
    const stored = this.storage.read<T[]>(this.storageKey);
    if (stored) return this.upgrade(stored);
    const seeded = this.seed();
    this.storage.write(this.storageKey, seeded);
    return seeded;
  }
}
