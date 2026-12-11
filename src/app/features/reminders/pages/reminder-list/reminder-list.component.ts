import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ClockService } from '@core/services/clock.service';
import { FoodService } from '@core/services/food.service';
import { ReminderService } from '@core/services/reminder.service';
import { ToastService } from '@core/services/toast.service';
import { PageHeaderComponent, SafetyDisclaimerComponent } from '@shared/components';
import { ReminderSectionComponent } from '../../components/reminder-section/reminder-section.component';
import { ReminderGroupId, ReminderRow, groupOf, toReminderRow } from '../../utils/reminder-groups.utils';

interface SectionConfig {
  id: ReminderGroupId;
  title: string;
  icon: string;
  tone: 'pending' | 'soon' | 'ok' | 'muted';
  empty: string;
}

const SECTIONS: readonly SectionConfig[] = [
  { id: 'atrasados', title: 'Atrasados para revisar', icon: 'history', tone: 'pending', empty: 'No tienes revisiones atrasadas.' },
  { id: 'hoy', title: 'Hoy', icon: 'today', tone: 'soon', empty: 'Nada que revisar hoy.' },
  { id: 'proximos', title: 'Próximos', icon: 'event_upcoming', tone: 'ok', empty: 'No hay recordatorios programados.' },
  { id: 'completados', title: 'Completados', icon: 'task_alt', tone: 'muted', empty: 'Aún no marcas recordatorios como revisados.' },
];

@Component({
  selector: 'app-reminder-list',
  imports: [PageHeaderComponent, SafetyDisclaimerComponent, ReminderSectionComponent],
  templateUrl: './reminder-list.component.html',
  styleUrl: './reminder-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReminderListComponent {
  private readonly reminders = inject(ReminderService);
  private readonly foods = inject(FoodService);
  private readonly clock = inject(ClockService);
  private readonly toast = inject(ToastService);

  protected readonly sections = computed(() => {
    const now = this.clock.now();
    const sorted = [...this.reminders.items()].sort((a, b) => a.remindAt.localeCompare(b.remindAt));
    const rows = new Map<ReminderGroupId, ReminderRow[]>(SECTIONS.map((s) => [s.id, []]));
    for (const reminder of sorted) {
      rows.get(groupOf(reminder, now))?.push(toReminderRow(reminder, this.foods.getById(reminder.foodId), now));
    }
    rows.get('completados')?.reverse();
    return SECTIONS.map((section) => ({ ...section, rows: rows.get(section.id) ?? [] }));
  });

  protected markDone(id: string): void {
    this.reminders.markDone(id);
    this.toast.success('Recordatorio marcado como revisado. Recuerda: si tienes dudas, no lo consumas.');
  }

  protected postpone(id: string): void {
    this.reminders.postpone(id);
    this.toast.show('Te lo recordaremos mañana.', 'info');
  }

  protected remove(id: string): void {
    this.reminders.remove(id);
    this.toast.show('Recordatorio eliminado.', 'info');
  }
}
