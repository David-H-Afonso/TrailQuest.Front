import type { HouseholdConsent } from '../models/household';

export const householdService = {
  async authorize(request: HouseholdConsent, approved: boolean): Promise<string> {
    const response = await fetch('/api/integrations/household/v1/authorize', {
      method: 'POST', credentials: 'same-origin', cache: 'no-store',
      headers: { 'X-TrailQuest-Client': 'local-web', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...request, approved }), signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) {
      const { code } = await response.json().catch(() => ({})) as { code?: string };
      if (response.status === 401) window.dispatchEvent(new Event('trailquest:session-expired'));
      throw { data: { code } };
    }
    return (await response.json() as { redirectUrl: string }).redirectUrl;
  },
};
