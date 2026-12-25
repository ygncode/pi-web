import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, cleanup, fireEvent, waitFor } from '@testing-library/svelte';
import UserThemesSettings from './UserThemesSettings.svelte';
import { confirmRequest, settleConfirm } from '../../shared/confirm-dialog.svelte.js';

afterEach(() => {
  cleanup();
  settleConfirm(false);
  vi.unstubAllGlobals();
});

// Answers a GET for one theme's CSS from `css`, and each POST with the next
// entry of `replies` (a payload, or { error, status }).
function stubApi({ css = {}, replies = [] } = {}) {
  const posts = [];
  const respond = (payload, status = 200) =>
    Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(payload) });
  vi.stubGlobal(
    'fetch',
    vi.fn((url, init) => {
      if (!init?.method) {
        const name = new URL(url, 'http://localhost').searchParams.get('name');
        return name in css
          ? respond({ name, css: css[name] })
          : respond({ error: 'theme not found' }, 404);
      }
      posts.push(JSON.parse(init.body));
      const reply = replies.shift() || { themes: [] };
      return reply.error ? respond({ error: reply.error }, reply.status || 400) : respond(reply);
    }),
  );
  return posts;
}

const q = (selector) => document.querySelector(selector);
const field = (name) => q(`[data-user-theme-field="${name}"]`);

function mount(props = {}) {
  const handlers = { onThemes: vi.fn(), onUse: vi.fn(), onSaved: vi.fn() };
  render(UserThemesSettings, {
    themes: [],
    dir: '/home/u/.pi/agent/pi-web/themes',
    ...handlers,
    ...props,
  });
  return handlers;
}

describe('UserThemesSettings', () => {
  it('shows the empty state and the themes folder', () => {
    mount();
    expect(q('[data-user-themes-empty]')).not.toBeNull();
    expect(q('[data-user-themes]').textContent).toContain('/home/u/.pi/agent/pi-web/themes');
  });

  it('lists themes and marks the active one, which has no Use button', () => {
    mount({ themes: ['ghosty', 'paper'], activeTheme: 'ghosty' });
    expect(q('[data-user-themes-empty]')).toBeNull();
    expect(q('[data-user-theme-row="ghosty"] [data-user-theme-active]')).not.toBeNull();
    expect(q('[data-user-theme-row="ghosty"] [data-user-theme-use]')).toBeNull();
    expect(q('[data-user-theme-row="paper"] [data-user-theme-active]')).toBeNull();
    expect(q('[data-user-theme-row="paper"] [data-user-theme-use]')).not.toBeNull();
  });

  it('switches to a theme with Use', async () => {
    const { onUse } = mount({ themes: ['ghosty'], activeTheme: 'dark' });
    await fireEvent.click(q('[data-user-theme-row="ghosty"] [data-user-theme-use]'));
    expect(onUse).toHaveBeenCalledWith('ghosty');
  });

  it('adds a theme, retargeting the starter CSS to the typed name', async () => {
    const posts = stubApi({ replies: [{ themes: ['sea'], active: 'dark' }] });
    const { onThemes, onSaved } = mount();

    await fireEvent.click(q('[data-user-theme-add]'));
    expect(field('css').value).toContain('[data-theme="my-theme"]');
    await fireEvent.input(field('name'), { target: { value: 'sea' } });
    expect(field('css').value).toContain('[data-theme="sea"]');
    await fireEvent.submit(q('[data-user-theme-form]'));

    await waitFor(() => expect(q('[data-user-theme-form]')).toBeNull());
    expect(posts).toHaveLength(1);
    expect(posts[0]).toMatchObject({ action: 'save', name: 'sea', create: true });
    expect(posts[0].css).toContain('[data-theme="sea"]');
    expect(onThemes).toHaveBeenCalledWith({ themes: ['sea'], active: 'dark' });
    expect(onSaved).toHaveBeenCalledTimes(1);
  });

  it('stops retargeting the CSS once the user has edited it', async () => {
    stubApi();
    mount();
    await fireEvent.click(q('[data-user-theme-add]'));
    await fireEvent.input(field('css'), {
      target: { value: '[data-theme="mine"] { --text: red; }' },
    });
    await fireEvent.input(field('name'), { target: { value: 'other' } });
    expect(field('css').value).toBe('[data-theme="mine"] { --text: red; }');
  });

  it('edits an existing theme under its fixed name', async () => {
    const posts = stubApi({
      css: { ghosty: '[data-theme="ghosty"] { --body-bg: #282c34; }' },
      replies: [{ themes: ['ghosty'], active: 'ghosty' }],
    });
    mount({ themes: ['ghosty'], activeTheme: 'ghosty' });

    await fireEvent.click(q('[data-user-theme-row="ghosty"] [data-user-theme-edit]'));
    await waitFor(() => expect(q('[data-user-theme-form]')).not.toBeNull());
    expect(field('name').readOnly).toBe(true);
    expect(field('css').value).toContain('#282c34');

    await fireEvent.input(field('css'), {
      target: { value: '[data-theme="ghosty"] { --body-bg: #000; }' },
    });
    await fireEvent.submit(q('[data-user-theme-form]'));

    await waitFor(() => expect(posts.length).toBe(1));
    expect(posts[0]).toEqual({
      action: 'save',
      name: 'ghosty',
      css: '[data-theme="ghosty"] { --body-bg: #000; }',
      create: false,
    });
  });

  it('shows the server error and keeps the form open when a save is rejected', async () => {
    stubApi({ replies: [{ error: 'a theme named sea already exists', status: 409 }] });
    const { onThemes, onSaved } = mount();
    await fireEvent.click(q('[data-user-theme-add]'));
    await fireEvent.input(field('name'), { target: { value: 'sea' } });
    await fireEvent.submit(q('[data-user-theme-form]'));

    await waitFor(() => expect(q('[data-user-theme-error]')).not.toBeNull());
    expect(q('[data-user-theme-error]').textContent).toContain('already exists');
    expect(q('[data-user-theme-form]')).not.toBeNull();
    expect(onThemes).not.toHaveBeenCalled();
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('cancelling the form sends nothing', async () => {
    const posts = stubApi();
    mount();
    await fireEvent.click(q('[data-user-theme-add]'));
    await fireEvent.click(q('[data-user-theme-cancel]'));
    expect(q('[data-user-theme-form]')).toBeNull();
    expect(posts).toEqual([]);
  });

  it('removes a theme only after the user confirms', async () => {
    const posts = stubApi({ replies: [{ themes: [], active: 'dark' }] });
    const { onUse } = mount({ themes: ['ghosty', 'paper'], activeTheme: 'paper' });

    await fireEvent.click(q('[data-user-theme-row="ghosty"] [data-user-theme-remove]'));
    await waitFor(() => expect(confirmRequest.current).not.toBeNull());
    expect(confirmRequest.current.danger).toBe(true);
    settleConfirm(false);
    await Promise.resolve();
    expect(posts).toEqual([]);

    await fireEvent.click(q('[data-user-theme-row="ghosty"] [data-user-theme-remove]'));
    await waitFor(() => expect(confirmRequest.current).not.toBeNull());
    settleConfirm(true);
    await waitFor(() => expect(posts).toEqual([{ action: 'remove', name: 'ghosty' }]));
    expect(onUse).not.toHaveBeenCalled();
  });

  it('follows the server off the active theme when it is removed', async () => {
    stubApi({ replies: [{ themes: [], active: 'dark' }] });
    const { onUse } = mount({ themes: ['ghosty'], activeTheme: 'ghosty' });

    await fireEvent.click(q('[data-user-theme-row="ghosty"] [data-user-theme-remove]'));
    await waitFor(() => expect(confirmRequest.current).not.toBeNull());
    settleConfirm(true);

    await waitFor(() => expect(onUse).toHaveBeenCalledWith('dark'));
  });

  it.each([
    ['/m/pirc/settings', true],
    ['/settings', false],
  ])('on %s, reloading an edited stylesheet itself is %s', async (path, reloads) => {
    window.history.replaceState({}, '', path);
    const link = document.createElement('link');
    link.dataset.userTheme = 'sea';
    document.head.appendChild(link);
    try {
      stubApi({ css: { sea: 'old' }, replies: [{ themes: ['sea'] }] });
      mount({ themes: ['sea'] });
      await fireEvent.click(q('[data-user-theme-edit]'));
      await waitFor(() => expect(field('css')).not.toBeNull());
      await fireEvent.submit(q('[data-user-theme-form]'));
      await waitFor(() => expect(q('[data-user-theme-form]')).toBeNull());
      expect(!!q('link[href^="/themes/sea.css?v="]')).toBe(reloads);
    } finally {
      document.head.querySelectorAll('link').forEach((el) => el.remove());
      window.history.replaceState({}, '', '/');
    }
  });
});
