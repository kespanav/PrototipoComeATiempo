import { HouseholdRole } from './role.model';

export interface HouseholdMember {
  id: string;
  name: string;
  role: HouseholdRole;
  avatarColor: string;
}
