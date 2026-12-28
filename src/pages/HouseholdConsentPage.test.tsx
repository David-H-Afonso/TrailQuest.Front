import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import type { AppUser } from '../models/account';
import { HouseholdConsentPage } from './HouseholdConsentPage';

const user = { id: 'fixture', username: 'walker', displayName: 'Walker', isOwner: false } as AppUser;
const query = new URLSearchParams({ client_id: 'household', redirect_uri: 'https://household.example/callback', state: 'fixture-state-value', code_challenge: 'A'.repeat(43), code_challenge_method: 'S256', scope: 'profile.read steps.read' });
function show(search = query.toString()) {
  const onRedirect = vi.fn();
  render(<MemoryRouter initialEntries={[`/integrations/household/authorize?${search}`]}><HouseholdConsentPage user={user} onRedirect={onRedirect} /></MemoryRouter>);
  return onRedirect;
}
const reply = (status: number, body: unknown) => vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify(body), { status }));

it('names the account and the shared data, then returns to Household', async () => {
  const request = reply(200, { redirectUrl: 'https://household.example/callback?code=fixture' });
  const onRedirect = show();
  expect(screen.getByText('Walker')).toBeVisible();
  expect(screen.getByText('Los pasos de hoy y tu objetivo')).toBeVisible();
  expect(screen.queryByText('Tu aventura actual y la próxima parada')).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Permitir' }));
  expect(onRedirect).toHaveBeenCalledWith('https://household.example/callback?code=fixture');
  expect(JSON.parse(request.mock.calls[0][1]!.body as string)).toMatchObject({ approved: true, state: 'fixture-state-value', scopes: ['profile.read', 'steps.read'] });
});

it('sends a refusal and explains an address that is not registered', async () => {
  const request = reply(400, { code: 'invalid_redirect_uri' });
  const onRedirect = show();
  await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
  expect(JSON.parse(request.mock.calls[0][1]!.body as string).approved).toBe(false);
  expect(await screen.findByRole('alert')).toHaveTextContent('no está registrada');
  expect(onRedirect).not.toHaveBeenCalled();
});

it.each(['', query.toString().replace('steps.read', 'wellness:read'), query.toString().replace('household&', 'other&')])('refuses a request it does not understand', (search) => {
  show(search);
  expect(screen.getByRole('alert')).toHaveTextContent('no es válido');
  expect(screen.queryByRole('button', { name: 'Permitir' })).not.toBeInTheDocument();
});
