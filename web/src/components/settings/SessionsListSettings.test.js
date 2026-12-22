import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import SessionsListSettings from './SessionsListSettings.svelte';

const HOME_VIEW = 'pi-web:v1:home-view';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('SessionsListSettings home view', () => {
  it('shows the sessions list as the choice before one is made', () => {
    render(SessionsListSettings, { props: { settings: { [HOME_VIEW]: '' } } });
    expect(document.querySelector(`[data-setting="${HOME_VIEW}"]`).value).toBe('list');
  });

  it('reflects and saves the choice', async () => {
    const onSave = vi.fn();
    render(SessionsListSettings, { props: { settings: { [HOME_VIEW]: 'session' }, onSave } });
    const select = document.querySelector(`[data-setting="${HOME_VIEW}"]`);
    expect(select.value).toBe('session');

    select.value = 'list';
    await fireEvent.change(select);

    expect(onSave).toHaveBeenCalledWith(HOME_VIEW, 'list');
  });
});
