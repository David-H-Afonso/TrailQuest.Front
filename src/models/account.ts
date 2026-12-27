export interface AppUser {
  id: string;
  username: string;
  displayName: string;
  isOwner: boolean;
  email?: string | null;
}

export interface UserSession {
  id: string;
  device: string | null;
  createdAtUtc: string;
  lastUsedAtUtc: string;
  isCurrent: boolean;
}

export interface Session {
  user: AppUser | null;
  setupRequired: boolean;
  expiresAtUtc?: string | null;
}

export interface GarminConnection {
  configured: boolean;
  verifiedAtUtc: string | null;
}
