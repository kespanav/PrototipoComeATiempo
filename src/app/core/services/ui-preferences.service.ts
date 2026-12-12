import { DOCUMENT, Injectable, computed, effect, inject, signal } from '@angular/core';
import { UserPreferences } from '@core/models';
import { LocalStorageService } from './storage/local-storage.service';
import { RoleService } from './role.service';

const PREFS_KEY = 'preferences';

/** Per-user preferences (simple mode, visible name). Simple mode toggles a class on `<body>`. */
@Injectable({ providedIn: 'root' })
export class UiPreferencesService {
  private readonly storage = inject(LocalStorageService);
  private readonly role = inject(RoleService);
  private readonly document = inject(DOCUMENT);
  private readonly state = signal<Record<string, UserPreferences>>(
    this.storage.read<Record<string, UserPreferences>>(PREFS_KEY) ?? {},
  );

  /** `displayName` is empty until the person chooses one; their own name is used meanwhile. */
  readonly current = computed<UserPreferences>(
    () => this.state()[this.role.profile().memberId] ?? { simpleMode: false, displayName: '' },
  );
  readonly simpleMode = computed(() => this.current().simpleMode);

  constructor() {
    effect(() => this.document.body.classList.toggle('simple-mode', this.simpleMode()));
  }

  setSimpleMode(simpleMode: boolean): void {
    this.patch({ simpleMode });
  }

  setDisplayName(displayName: string): void {
    this.patch({ displayName: displayName.trim() });
  }

  reset(): void {
    this.state.set({});
    this.storage.remove(PREFS_KEY);
  }

  private patch(changes: Partial<UserPreferences>): void {
    const next = { ...this.state(), [this.role.profile().memberId]: { ...this.current(), ...changes } };
    this.state.set(next);
    this.storage.write(PREFS_KEY, next);
  }
}
