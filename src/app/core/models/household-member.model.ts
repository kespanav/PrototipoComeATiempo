import { Role } from './role.model';

export interface HouseholdMember {
  id: string;
  name: string;
  role: Role;
  avatarColor: string;
}
