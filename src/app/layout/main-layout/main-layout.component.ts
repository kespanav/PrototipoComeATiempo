import { ChangeDetectionStrategy, Component, DOCUMENT, DestroyRef, OnInit, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { AuthService } from '@core/services/auth.service';
import { CurrentUserService } from '@core/services/current-user.service';
import { FoodService } from '@core/services/food.service';
import { HouseholdService } from '@core/services/household.service';
import { LayoutService } from '@core/services/layout.service';
import { MusicPlayerService } from '@core/services/music-player.service';
import { ReminderService } from '@core/services/reminder.service';
import { RoleService } from '@core/services/role.service';
import { ThemeService } from '@core/services/theme.service';
import { ToastService } from '@core/services/toast.service';
import { BottomNavComponent } from '../bottom-nav/bottom-nav.component';
import { MusicPanelComponent } from '../music-panel/music-panel.component';
import { RecipeChatPanelComponent } from '../recipe-chat-panel/recipe-chat-panel.component';
import { activeNavRoute } from '../navigation.config';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { TopbarComponent } from '../topbar/topbar.component';

const NOTIFIED_KEY = 'come-a-tiempo:review-notice';

/** Shell inherited by every internal page: sidebar + topbar + bottom-nav + outlet. */
@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, SidebarComponent, TopbarComponent, BottomNavComponent, MusicPanelComponent, RecipeChatPanelComponent],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'layout.closeDrawer()' },
})
export class MainLayoutComponent implements OnInit {
  protected readonly layout = inject(LayoutService);
  protected readonly roles = inject(RoleService);
  protected readonly auth = inject(AuthService);
  protected readonly household = inject(HouseholdService);
  protected readonly currentUser = inject(CurrentUserService);
  protected readonly theme = inject(ThemeService);
  protected readonly music = inject(MusicPlayerService);
  protected readonly chatOpen = signal(false);
  private readonly reminders = inject(ReminderService);
  private readonly foods = inject(FoodService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly session = inject(DOCUMENT).defaultView?.sessionStorage;

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    { initialValue: this.router.url },
  );

  protected readonly activeRoute = computed(() => activeNavRoute(this.url()));
  protected readonly pageTitle = computed(() => {
    this.url();
    return this.deepestSnapshot().title ?? '';
  });
  protected readonly badges = computed(() => ({ reminders: this.reminders.dueCount() }));

  protected readonly inHousehold = computed(() => this.auth.isLoggedIn() && this.roles.can('household:use'));

  constructor() {
    // Also when the administrator closes the session or blocks the account from another tab.
    effect(() => {
      if (!this.auth.isLoggedIn()) void this.router.navigateByUrl('/login');
    });
  }

  ngOnInit(): void {
    const subscription = this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.layout.closeDrawer());
    this.destroyRef.onDestroy(() => subscription.unsubscribe());
    setTimeout(() => this.notifyPendingReviews(), 800);
  }

  protected search(query: string): void {
    void this.router.navigate(['/inventario'], { queryParams: { q: query || null } });
  }

  /** Simulated notification shown once per login. */
  private notifyPendingReviews(): void {
    const visit = this.auth.session()?.id;
    if (!visit || !this.inHousehold() || this.session?.getItem(NOTIFIED_KEY) === visit) return;
    this.session?.setItem(NOTIFIED_KEY, visit);
    const [first, ...rest] = this.reminders.overdue();
    const food = first ? this.foods.getById(first.foodId) : undefined;
    if (!food) return;
    const extra = rest.length > 0 ? ` (y ${rest.length} más)` : '';
    this.toast.show(`Es momento de revisar: ${food.name}${extra}. Comprueba sus condiciones antes de consumirlo.`, 'info', 7000);
  }

  private deepestSnapshot(): ActivatedRouteSnapshot {
    let snapshot = this.router.routerState.snapshot.root;
    while (snapshot.firstChild) snapshot = snapshot.firstChild;
    return snapshot;
  }
}
