import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RecipeMatch } from '@core/models';
import { IconComponent } from '@shared/components';

/** Suggests one recipe that uses foods whose review date is close. */
@Component({
  selector: 'app-recipe-highlight',
  imports: [RouterLink, IconComponent],
  templateUrl: './recipe-highlight.component.html',
  styleUrl: './recipe-highlight.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecipeHighlightComponent {
  readonly match = input.required<RecipeMatch>();

  protected readonly foods = computed(() => this.match().useSoon.map((food) => food.name).join(' y '));
}
