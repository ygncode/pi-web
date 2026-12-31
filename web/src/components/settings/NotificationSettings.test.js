import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import NotificationSettings from './NotificationSettings.svelte';
import { watchInstallOffer } from '../../shared/install-app.svelte.js';
import { machinesStore } from '../../shared/machines-store.svelte.js';

describe('NotificationSettings', () => {
  afterEach(() => {
    machinesStore.machines = [];
    vi.unstubAllGlobals();
  });

  it('says how to install the app, only where that is possible', async () => {
    vi.stubGlobal('fetch', async () => ({ ok: false }));
    vi.stubGlobal('isSecureContext', true);
    render(NotificationSettings);
    expect(screen.queryByText('Install as an app')).toBeNull();
    watchInstallOffer();
    const offer = Object.assign(new Event('beforeinstallprompt'), { prompt: vi.fn() });
    window.dispatchEvent(offer);
    (await screen.findByRole('button', { name: 'Install' })).click();
    expect(offer.prompt).toHaveBeenCalledOnce();
    await vi.waitFor(() => expect(screen.queryByText('Install as an app')).toBeNull());
  });

  it('says that it covers all machines once there are several', async () => {
    vi.stubGlobal('fetch', async () => ({ ok: false }));
    render(NotificationSettings);
    expect(screen.queryByText(/Covers all your machines/)).toBeNull();
    machinesStore.machines = [{ id: 'pirc', name: 'pirc', status: 'ready' }];
    expect(await screen.findByText(/Covers all your machines/)).toBeInTheDocument();
  });
});
