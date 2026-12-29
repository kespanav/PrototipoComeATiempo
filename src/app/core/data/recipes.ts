import { Recipe } from '@core/models';
import { EVERYDAY_RECIPES } from './recipes-everyday';
import { DAILY_RECIPES } from './recipes-daily';
import { HEALTH_RECIPES } from './recipes-health';
import { LIGHT_RECIPES } from './recipes-light';

export const RECIPES: readonly Recipe[] = [...DAILY_RECIPES, ...HEALTH_RECIPES, ...LIGHT_RECIPES, ...EVERYDAY_RECIPES];
