import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { AppUser, UserSession } from '../../models/account';
import { useAppDispatch } from '../../store';
import { adventureApi } from '../../services/adventureApi';
import { accountService } from '../../services/accountService';
import { describeDevice } from '../../utils/describeDevice';
import { getErrorMessage } from '../../utils/errors';
import { Button } from '../elements/Button';
import { Icon } from '../elements/Icon';
import type { ToastMessage } from '../elements/Toast';

const formatDate = (value: string) => new Date(value).toLocaleDateString('es-ES');

export function AccessPanel({ user, onFeedback }: { user: AppUser; onFeedback: (message: ToastMessage) => void }) {
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState(user.email ?? '');
  const [sessions, setSessions] = useState<UserSession[] | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(() => accountService.getSessions().then(setSessions, (failure: unknown) => setError(getErrorMessage(failure))), []);
  useEffect(() => { void load(); }, [load]);

  async function run(action: () => Promise<void>) {
    setPending(true); setError('');
    try { await action(); } catch (failure) { setError(getErrorMessage(failure)); } finally { setPending(false); }
  }
  function saveEmail(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      const updated = await accountService.updateEmail(email);
      setEmail(updated.email ?? '');
      dispatch(adventureApi.util.updateQueryData('getSession', undefined, (session) => { session.user = updated; }));
      onFeedback({ text: updated.email ? 'Correo guardado. Ya puedes entrar con él.' : 'Correo eliminado.' });
    });
  }
  const close = (action: () => Promise<void>, text: string) => void run(async () => { await action(); await load(); onFeedback({ text }); });

  return <section className="settings-panel panel"><div className="settings-panel__heading"><span className="settings-icon"><Icon name="shield" /></span><div><h2>Acceso y sesiones</h2><p>Cada sesión dura un año o hasta que la cierres.</p></div></div>
    <form className="form-stack" onSubmit={saveEmail}><label className="field">Correo (opcional)<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} /><span className="field-help">Con el correo puedes entrar igual que con tu usuario.</span></label>
      <div className="settings-panel__actions"><Button type="submit" variant="secondary" icon="check" loading={pending} disabled={email.trim().toLowerCase() === (user.email ?? '')}>Guardar correo</Button></div></form>
    {error && <p className="form-error" role="alert">{error}</p>}
    <ul className="account-user-list account-session-list" aria-label="Sesiones abiertas">{sessions?.map((item) => { const device = describeDevice(item.device) ?? 'Dispositivo desconocido'; return <li key={item.id}><div><strong>{device}</strong><span>Abierta el {formatDate(item.createdAtUtc)} · Último uso {formatDate(item.lastUsedAtUtc)}</span></div>
      {item.isCurrent ? <span className="badge">Esta sesión</span> : <Button variant="ghost" disabled={pending} aria-label={`Cerrar la sesión de ${device}`} onClick={() => close(() => accountService.closeSession(item.id), 'Sesión cerrada.')}>Cerrar</Button>}</li>; })}</ul>
    {sessions?.some((item) => !item.isCurrent) && <Button variant="secondary" disabled={pending} onClick={() => close(accountService.closeOtherSessions, 'Las demás sesiones están cerradas.')}>Cerrar las demás sesiones</Button>}
  </section>;
}
