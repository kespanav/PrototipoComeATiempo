import { HouseholdMember } from '@core/models';

export const AVATAR_COLORS = ['#7C5CDB', '#2E9E6B', '#F29E4C', '#3B82F6', '#D9467A', '#0E9AA7'] as const;

export const DEFAULT_HOUSEHOLD_NAME = 'Hogar Pérez';

export function createMockHousehold(): HouseholdMember[] {
  return [
    { id: 'm-maria', name: 'María Pérez', role: 'responsable', avatarColor: AVATAR_COLORS[0] },
    { id: 'm-luis', name: 'Luis Pérez', role: 'integrante', avatarColor: AVATAR_COLORS[1] },
    { id: 'm-ana', name: 'Ana Pérez', role: 'integrante', avatarColor: AVATAR_COLORS[2] },
    { id: 'm-sofia', name: 'Sofía Pérez', role: 'integrante', avatarColor: AVATAR_COLORS[3] },
  ];
}
