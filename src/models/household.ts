export type HouseholdConsent = {
  clientId: string; redirectUri: string; state: string; codeChallenge: string; codeChallengeMethod: string; scopes: string[];
};
export type HouseholdLink = { id: string; scopes: string[]; createdAtUtc: string; lastUsedAtUtc: string | null };

export const householdConsentPath = '/integrations/household/authorize';
export const householdScopes: Record<string, string> = {
  'profile.read': 'Tu nombre en TrailQuest',
  'steps.read': 'Los pasos de hoy y tu objetivo',
  'journey.read': 'Tu aventura actual y la próxima parada',
};
