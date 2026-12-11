import { DOCUMENT, Injectable, computed, inject, signal } from '@angular/core';
import { LocalStorageService } from './storage/local-storage.service';

export type Breakpoint = 'mobile' | 'tablet' | 'desktop';

const COLLAPSED_KEY = 'sidebar-collapsed';

/** Sidebar state: collapsed on desktop, drawer on tablet/phone. */
@Injectable({ providedIn: 'root' })
export class LayoutService {
  private readonly storage = inject(LocalStorageService);
  private readonly window = inject(DOCUMENT).defaultView;
  private readonly tabletQuery = this.window?.matchMedia('(min-width: 768px)');
  private readonly desktopQuery = this.window?.matchMedia('(min-width: 1024px)');

  readonly breakpoint = signal<Breakpoint>(this.readBreakpoint());
  readonly sidebarCollapsed = signal(this.storage.read<boolean>(COLLAPSED_KEY) ?? false);
  readonly drawerOpen = signal(false);

  /** True when the sidebar shows only icons. */
  readonly sidebarCompact = computed(() => {
    const breakpoint = this.breakpoint();
    if (breakpoint === 'tablet') return !this.drawerOpen();
    return breakpoint === 'desktop' && this.sidebarCollapsed();
  });

  constructor() {
    const update = (): void => {
      this.breakpoint.set(this.readBreakpoint());
      this.drawerOpen.set(false);
    };
    this.tabletQuery?.addEventListener('change', update);
    this.desktopQuery?.addEventListener('change', update);
  }

  /** ☰ button: collapses the sidebar on desktop, opens the drawer elsewhere. */
  toggleMenu(): void {
    if (this.breakpoint() === 'desktop') {
      this.sidebarCollapsed.update((value) => !value);
      this.storage.write(COLLAPSED_KEY, this.sidebarCollapsed());
      return;
    }
    this.drawerOpen.update((open) => !open);
  }

  closeDrawer(): void {
    this.drawerOpen.set(false);
  }

  private readBreakpoint(): Breakpoint {
    if (this.desktopQuery?.matches) return 'desktop';
    return this.tabletQuery?.matches ? 'tablet' : 'mobile';
  }
}
