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

  readonly current = computed<UserPreferences>(() => {
    const user = this.role.demoUser();
    return this.state()[user.memberId] ?? { simpleMode: false, displayName: user.name };
  });
  readonly simpleMode = computed(() => this.current().simpleMode);

  constructor() {
    effect(() => this.document.body.classList.toggle('simple-mode', this.simpleMode()));
  }

  setSimpleMode(simpleMode: boolean): void {
    this.patch({ simpleMode });
  }

  setDisplayName(displayName: string, memberId = this.role.demoUser().memberId): void {
    this.patch({ displayName: displayName.trim() }, memberId);
  }

  reset(): void {
    this.state.set({});
    this.storage.remove(PREFS_KEY);
  }

  private patch(changes: Partial<UserPreferences>, memberId = this.role.demoUser().memberId): void {
    const base = this.state()[memberId] ?? this.current();
    const next = { ...this.state(), [memberId]: { ...base, ...changes } };
    this.state.set(next);
    this.storage.write(PREFS_KEY, next);
  }
}
