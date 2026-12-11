import { Signal } from '@angular/core';

/**
 * Data-access contract shared by every domain service.
 * Today it is implemented by `BaseLocalRepository` (localStorage); tomorrow a
 * `BaseSupabaseRepository` can implement it and be swapped in `app.config.ts`.
 */
export interface Repository<T extends { id: string }> {
  readonly items: Signal<readonly T[]>;
  getAll(): readonly T[];
  getById(id: string): T | undefined;
  create(data: Omit<T, 'id'>): T;
  update(id: string, changes: Partial<Omit<T, 'id'>>): T | undefined;
  remove(id: string): void;
  reset(): void;
}
