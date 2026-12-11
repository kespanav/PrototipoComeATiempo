import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { DemoDataService } from '@core/services/demo-data.service';
import { ToastService } from '@core/services/toast.service';
import { ConfirmDialogComponent, IconComponent, PageHeaderComponent } from '@shared/components';

/** Only reachable by the administrator (roleGuard). */
@Component({
  selector: 'app-reset-data',
  imports: [RouterLink, PageHeaderComponent, ConfirmDialogComponent, IconComponent],
  templateUrl: './reset-data.component.html',
  styleUrl: './reset-data.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResetDataComponent {
  private readonly demoData = inject(DemoDataService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly confirmOpen = signal(false);

  protected reset(): void {
    this.confirmOpen.set(false);
    this.demoData.resetAll();
    this.toast.success('Restablecimos los datos de demostración.');
    void this.router.navigateByUrl('/inicio');
  }
}
