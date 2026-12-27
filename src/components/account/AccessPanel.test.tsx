import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { accountService } from '../../services/accountService';
import { createAppStore } from '../../store';
import { AccessPanel } from './AccessPanel';
import { UsersPanel } from './AccountPanels';

vi.mock('../../services/accountService', () => ({ accountService: { getSessions: vi.fn(), updateEmail: vi.fn(), closeSession: vi.fn(), closeOtherSessions: vi.fn(), resetPassword: vi.fn() } }));
const owner = { id: 'owner', username: 'owner', displayName: 'Owner', isOwner: true, email: null };
const member = { id: 'member', username: 'member', displayName: 'Member', isOwner: false, email: null };
vi.mock('../../services/adventureApi', async (importOriginal) => ({ ...await importOriginal<object>(), useGetUsersQuery: () => ({ currentData: [owner, member], isError: false }) }));

const session = (id: string, isCurrent: boolean) => ({ id, device: null, createdAtUtc: '2026-12-01T10:00:00Z', lastUsedAtUtc: '2026-12-02T10:00:00Z', isCurrent });

describe('account access', () => {
  beforeEach(() => vi.clearAllMocks());

  it('saves the optional email and closes another session', async () => {
    vi.mocked(accountService.getSessions).mockResolvedValueOnce([session('here', true), session('there', false)]).mockResolvedValue([session('here', true)]);
    vi.mocked(accountService.updateEmail).mockResolvedValue({ ...owner, email: 'owner@example.test' });
    vi.mocked(accountService.closeSession).mockResolvedValue();
    const feedback = vi.fn(); const actor = userEvent.setup();
    render(<Provider store={createAppStore()}><AccessPanel user={owner} onFeedback={feedback} /></Provider>);

    await actor.click(await screen.findByRole('button', { name: /Cerrar la sesión de/ }));
    expect(accountService.closeSession).toHaveBeenCalledWith('there');
    expect(screen.queryByRole('button', { name: 'Cerrar las demás sesiones' })).not.toBeInTheDocument();

    await actor.type(screen.getByLabelText(/Correo/), 'owner@example.test');
    await actor.click(screen.getByRole('button', { name: 'Guardar correo' }));
    expect(accountService.updateEmail).toHaveBeenCalledWith('owner@example.test');
    expect(feedback).toHaveBeenLastCalledWith({ text: 'Correo guardado. Ya puedes entrar con él.' });
  });

  it('lets the owner set a one-character password for somebody else only', async () => {
    HTMLDialogElement.prototype.showModal ??= function showModal() { this.open = true; };
    HTMLDialogElement.prototype.close ??= function close() { this.open = false; };
    vi.mocked(accountService.resetPassword).mockResolvedValue();
    const actor = userEvent.setup();
    render(<Provider store={createAppStore()}><UsersPanel user={owner} onFeedback={vi.fn()} /></Provider>);
    expect(screen.queryByRole('button', { name: 'Cambiar la contraseña de Owner' })).not.toBeInTheDocument();
    await actor.click(screen.getByRole('button', { name: 'Cambiar la contraseña de Member' }));
    await actor.type(screen.getByLabelText('Nueva contraseña'), '1');
    await actor.click(screen.getByRole('button', { name: 'Cambiar contraseña' }));
    expect(accountService.resetPassword).toHaveBeenCalledWith('member', '1');
  });
});
