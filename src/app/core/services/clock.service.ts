import { Injectable, signal } from '@angular/core';

/** Current time as a signal, refreshed every minute so review states stay up to date. */
@Injectable({ providedIn: 'root' })
export class ClockService {
  private readonly current = signal(new Date());
  readonly now = this.current.asReadonly();

  constructor() {
    setInterval(() => this.current.set(new Date()), 60_000);
  }
}
