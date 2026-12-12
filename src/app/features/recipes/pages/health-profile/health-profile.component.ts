import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HEALTH_CONDITIONS } from '@core/data/health-conditions';
import { CurrentUserService } from '@core/services/current-user.service';
import { HealthProfileService } from '@core/services/health-profile.service';
import { RecipeService } from '@core/services/recipe.service';
import { IconComponent, PageHeaderComponent } from '@shared/components';
import { ConditionOptionComponent } from '../../components/condition-option/condition-option.component';

@Component({
  selector: 'app-health-profile',
  imports: [RouterLink, PageHeaderComponent, IconComponent, ConditionOptionComponent],
  templateUrl: './health-profile.component.html',
  styleUrl: './health-profile.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthProfileComponent {
  protected readonly health = inject(HealthProfileService);
  protected readonly user = inject(CurrentUserService).user;
  protected readonly recipeCount = computed(() => this.recipes.suggestions().length);
  protected readonly options = HEALTH_CONDITIONS;
  private readonly recipes = inject(RecipeService);
}
