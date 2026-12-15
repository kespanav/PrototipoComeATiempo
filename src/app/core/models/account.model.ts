import { Role } from './role.model';

/** The password itself is never stored, only this. */
export interface PasswordHash {
  salt: string;
  hash: string;
}

/** Login account. Household accounts belong to a person of the family; administrators do not. */
export interface Account {
  id: string;
  username: string;
  /** Only without Supabase: with it, Supabase Auth keeps the password. */
  password?: PasswordHash;
  blocked: boolean;
  createdAt: string;
  /** Person of the household (it has the name and the role). Empty for administrators. */
  memberId?: string;
  /** Name of an administrator. */
  name?: string;
}

export interface AccountProfile {
  /** Household member id, or the account id for administrators. */
  memberId: string;
  name: string;
  role: Role;
  avatarColor: string;
}

/** Why a session ended. Only `logout` is the person's own action. */
export type AccessEndReason = 'logout' | 'closed-by-admin' | 'blocked' | 'password-changed' | 'deleted';

/** One entry to the app: when the person came in and when they left. */
export interface AccessRecord {
  id: string;
  accountId: string;
  /** Kept here so the history still makes sense if the account is deleted. */
  userName: string;
  startedAt: string;
  lastSeenAt: string;
  endedAt?: string;
  endReason?: AccessEndReason;
}

export type AccountStatus = 'online' | 'left-open' | 'offline' | 'blocked';

/** Account with everything the administrator needs to see. */
export interface AccountView extends AccountProfile {
  account: Account;
  status: AccountStatus;
  openSessions: number;
  lastAccess?: AccessRecord;
  isMe: boolean;
}

export type LoginResult = 'ok' | 'invalid' | 'blocked' | 'unsupported' | 'offline';

/** What the administrator fills in for an account. */
export interface AccountDraft {
  name: string;
  username: string;
  role: Role;
  /** Existing family member without an account; empty to create the person. */
  memberId: string;
}
