import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import NotificationSettings from './NotificationSettings.svelte';
import { machinesStore } from '../../shared/machines-store.svelte.js';

describe('NotificationSettings', () => {
  afterEach(() => {
    machinesStore.machines = [];
    vi.unstubAllGlobals();
  });

  it('says that it covers all machines once there are several', async () => {
    vi.stubGlobal('fetch', async () => ({ ok: false }));
    render(NotificationSettings);
    expect(screen.queryByText(/Covers all your machines/)).toBeNull();
    machinesStore.machines = [{ id: 'pirc', name: 'pirc', status: 'ready' }];
    expect(await screen.findByText(/Covers all your machines/)).toBeInTheDocument();
  });
});
