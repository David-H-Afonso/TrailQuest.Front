import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { AppUser } from '../models/account';
import { householdScopes, type HouseholdConsent } from '../models/household';
import { householdService } from '../services/householdService';
import { getErrorMessage } from '../utils/errors';
import { Button } from '../components/elements/Button';

function readRequest(search: string): HouseholdConsent | null {
  const query = new URLSearchParams(search);
  const value = (name: string) => query.get(name) ?? '';
  const scopes = value('scope').split(' ').filter(Boolean);
  if (value('client_id') !== 'household' || !value('redirect_uri') || !value('state') || !value('code_challenge') || !scopes.length || scopes.some((scope) => !Object.hasOwn(householdScopes, scope))) return null;
  return { clientId: 'household', redirectUri: value('redirect_uri'), state: value('state'), codeChallenge: value('code_challenge'), codeChallengeMethod: value('code_challenge_method'), scopes };
}

export function HouseholdConsentPage({ user, onRedirect = (url) => window.location.assign(url) }: { user: AppUser; onRedirect?: (url: string) => void }) {
  const request = readRequest(useLocation().search);
  const [pending, setPending] = useState<'allow' | 'deny' | null>(null);
  const [error, setError] = useState('');
  async function decide(approved: boolean) {
    if (!request) return;
    setPending(approved ? 'allow' : 'deny'); setError('');
    try { onRedirect(await householdService.authorize(request, approved)); }
    catch (failure) { setError(getErrorMessage(failure)); setPending(null); }
  }
  return <main className="consent-layout"><section className="sign-in-form panel" aria-labelledby="consent-title">
    <span className="brand"><img src="/favicon.svg" alt="" width="40" height="40" /><span>trail<span>quest</span></span></span>
    <h1 id="consent-title">Conectar con Household</h1>
    {request ? <>
      <p>Household podrá leer estos datos de <strong>{user.displayName}</strong> (@{user.username}):</p>
      <ul className="consent-scopes">{request.scopes.map((scope) => <li key={scope}>{householdScopes[scope]}</li>)}</ul>
      <p>No verá tu salud, tus entrenamientos, tus trazados ni tu clave de Garmin. Puedes desconectarlo cuando quieras desde Ajustes.</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="modal__actions"><Button variant="ghost" loading={pending === 'deny'} disabled={pending !== null} onClick={() => void decide(false)}>Cancelar</Button><Button icon="check" loading={pending === 'allow'} disabled={pending !== null} onClick={() => void decide(true)}>Permitir</Button></div>
    </> : <><p className="form-error" role="alert">El enlace de conexión no es válido. Vuelve a Household y empieza de nuevo.</p><Link className="button button--secondary" to="/">Ir a TrailQuest</Link></>}
  </section></main>;
}
