import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import NotificationSettings from './NotificationSettings.svelte';
import { confirmRequest, settleConfirm } from '../../shared/confirm-dialog.svelte.js';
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
    vi.stubGlobal('Notification', { permission: 'default' });
    vi.stubGlobal('fetch', async () => ({ ok: false }));
    render(NotificationSettings);
    expect(screen.queryByText(/Covers all your machines/)).toBeNull();
    machinesStore.machines = [{ id: 'pirc', name: 'pirc', status: 'ready' }];
    expect(await screen.findByText(/Covers all your machines/)).toBeInTheDocument();
  });

  describe('the switch, which is one setting for all devices', () => {
    const KEY = 'pi-share:v1:notify-on-done';
    const show = (value) => {
      vi.stubGlobal('fetch', async () => ({ ok: false }));
      const onSave = vi.fn();
      render(NotificationSettings, { settings: { [KEY]: value }, onSave });
      return { onSave, box: document.querySelector(`[data-setting="${KEY}"]`) };
    };
    beforeEach(() => localStorage.setItem(KEY, 'true'));
    afterEach(() => localStorage.clear());

    it('cannot be touched where the browser has no notifications, as in Safari on an iPhone', () => {
      vi.stubGlobal('Notification', undefined);
      const { onSave, box } = show('true');
      box.click();
      expect(onSave).not.toHaveBeenCalled();
      expect(localStorage.getItem(KEY)).toBe('true');
      expect(box.checked).toBe(false);
      expect(screen.getByText(/This browser cannot show notifications/)).toBeInTheDocument();
    });

    it.each(['denied', 'default'])('saves nothing when the answer is %s', async (answer) => {
      const requestPermission = vi.fn(async () => answer);
      vi.stubGlobal('Notification', { permission: 'default', requestPermission });
      const { onSave, box } = show('false');
      box.click();
      expect(requestPermission).toHaveBeenCalledOnce();
      await vi.waitFor(() => expect(box.checked).toBe(false));
      expect(onSave).not.toHaveBeenCalled();
      expect(localStorage.getItem(KEY)).toBe('true');
    });

    it.each(['denied', 'default'])(
      'asks before it turns them off for all devices when the permission is %s',
      async (permission) => {
        vi.stubGlobal('Notification', { permission });
        const { onSave, box } = show('true');
        expect(box.checked).toBe(true);
        box.click();
        await vi.waitFor(() => expect(confirmRequest.current).not.toBeNull());
        settleConfirm(false);
        await vi.waitFor(() => expect(box.checked).toBe(true));
        expect(onSave).not.toHaveBeenCalled();
        expect(localStorage.getItem(KEY)).toBe('true');
        box.click();
        await vi.waitFor(() => expect(confirmRequest.current).not.toBeNull());
        settleConfirm(true);
        await vi.waitFor(() => expect(onSave).toHaveBeenCalledExactlyOnceWith(KEY, 'false'));
      },
    );

    it('checks current permission before turning off for all devices', async () => {
      const notification = { permission: 'granted' };
      vi.stubGlobal('Notification', notification);
      const { onSave, box } = show('true');
      notification.permission = 'denied';
      box.click();
      await new Promise((resolve) => setTimeout(resolve));
      expect(onSave).not.toHaveBeenCalled();
      expect(confirmRequest.current).not.toBeNull();
      settleConfirm(false);
    });

    it('does not ask when the permission was given meanwhile', async () => {
      const notification = { permission: 'denied' };
      vi.stubGlobal('Notification', notification);
      const { onSave, box } = show('true');
      notification.permission = 'granted';
      box.click();
      await vi.waitFor(() => expect(onSave).toHaveBeenCalledExactlyOnceWith(KEY, 'false'));
      expect(confirmRequest.current).toBeNull();
    });

    it.each([
      ['visibilitychange', document],
      ['focus', window],
    ])('shows what the browser allows now after %s', async (event, target) => {
      const notification = { permission: 'denied' };
      vi.stubGlobal('Notification', notification);
      const { box } = show('false');
      expect(box.disabled).toBe(true);
      notification.permission = 'granted';
      target.dispatchEvent(new Event(event));
      await vi.waitFor(() => expect(box.disabled).toBe(false));
      expect(screen.queryByText(/This browser blocks notifications/)).toBeNull();
      notification.permission = 'denied';
      target.dispatchEvent(new Event(event));
      await vi.waitFor(() => expect(box.disabled).toBe(true));
    });

    it('says that the browser blocks them, and cannot be turned on there', () => {
      vi.stubGlobal('Notification', { permission: 'denied' });
      const { box } = show('false');
      expect(box.disabled).toBe(true);
      expect(screen.getByText(/This browser blocks notifications/)).toBeInTheDocument();
    });

    it('is saved when the browser allows notifications, and when it is turned off', async () => {
      vi.stubGlobal('Notification', { permission: 'granted' });
      const { onSave, box } = show('false');
      box.click();
      await vi.waitFor(() => expect(onSave).toHaveBeenLastCalledWith(KEY, 'true'));
      box.checked = true;
      box.click();
      await vi.waitFor(() => expect(onSave).toHaveBeenLastCalledWith(KEY, 'false'));
    });
  });
});
