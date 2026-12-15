import { Signal } from '@angular/core';

/**
 * Data-access contract shared by every domain service.
 * `BaseLocalRepository` implements it, in localStorage or connected to a Supabase table.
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
