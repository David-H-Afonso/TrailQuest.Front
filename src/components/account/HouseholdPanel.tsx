import { useState } from 'react';
import { householdScopes } from '../../models/household';
import { useGetHouseholdLinksQuery, useUnlinkHouseholdMutation } from '../../services/adventureApi';
import { getErrorMessage } from '../../utils/errors';
import { formatDate } from '../../utils/format';
import { Button } from '../elements/Button';
import { Icon } from '../elements/Icon';
import type { ToastMessage } from '../elements/Toast';

export function HouseholdPanel({ accountId, onFeedback }: { accountId: string; onFeedback: (message: ToastMessage) => void }) {
  const { currentData: links } = useGetHouseholdLinksQuery(accountId);
  const [unlink] = useUnlinkHouseholdMutation();
  const [removing, setRemoving] = useState('');
  if (!links?.length) return null;
  async function remove(id: string) {
    setRemoving(id);
    try { await unlink(id).unwrap(); onFeedback({ text: 'Household ya no puede leer tus datos.' }); }
    catch (failure) { onFeedback({ text: getErrorMessage(failure), error: true }); }
    finally { setRemoving(''); }
  }
  return <section className="settings-panel panel"><div className="settings-panel__heading"><span className="settings-icon"><Icon name="key" /></span><div><h2>Household</h2><p>Conectado a tu cuenta.</p></div></div>
    <div className="grant-list">{links.map((link) => <div className="grant-row" key={link.id}><strong>Desde el {formatDate(link.createdAtUtc.slice(0, 10))}</strong><small>{link.scopes.map((scope) => householdScopes[scope] ?? scope).join(' · ')}</small>{link.lastUsedAtUtc && <span>Último uso: {formatDate(link.lastUsedAtUtc.slice(0, 10))}</span>}<Button variant="ghost" compact loading={removing === link.id} onClick={() => void remove(link.id)}>Desconectar</Button></div>)}</div>
  </section>;
}
