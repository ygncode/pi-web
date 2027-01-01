import { describe, expect, it, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/svelte';
import SessionEntry from './SessionEntry.svelte';

afterEach(cleanup);

function model(entries = []) {
  return { entries, renderedTools: null };
}

describe('SessionEntry', () => {
  it('shows that a message came from another session', () => {
    const content = '[Sent by the session "Release" (019e-ab)]\n\nhello';
    const entry = { id: 'u', type: 'message', message: { role: 'user', content } };
    const { container } = render(SessionEntry, { props: { entry } });
    const node = container.querySelector('#entry-u');
    expect(node).toHaveClass('from-session');
    expect(node.querySelector('.message-sender').textContent.trim()).toBe(
      'Sent by the session “Release”',
    );
    expect(node.querySelector('.markdown-content').textContent.trim()).toBe('hello');
  });

  it('renders a user message with its text under an entry anchor', () => {
    const entry = { id: 'u', type: 'message', message: { role: 'user', content: 'hello' } };
    const { container } = render(SessionEntry, { props: { entry, model: model([entry]) } });
    const node = container.querySelector('#entry-u');
    expect(node).not.toBeNull();
    expect(node).toHaveClass('user-message');
    expect(node.textContent).toContain('hello');
  });

  it('renders an assistant message', () => {
    const entry = {
      id: 'a',
      type: 'message',
      message: { role: 'assistant', content: [{ type: 'text', text: 'hi' }] },
    };
    const { container } = render(SessionEntry, { props: { entry, model: model([entry]) } });
    const node = container.querySelector('#entry-a');
    expect(node).toHaveClass('assistant-message');
    expect(node.textContent).toContain('hi');
  });

  it('renders nothing for tool-result entries', () => {
    const entry = {
      id: 'r',
      type: 'message',
      message: { role: 'toolResult', toolCallId: 'c', content: [] },
    };
    const { container } = render(SessionEntry, { props: { entry, model: model([entry]) } });
    expect(container.querySelector('#entry-r')).toBeNull();
  });

  it('renders a model change but omits implicit ones', () => {
    const entry = { id: 'm', type: 'model_change', provider: 'p', modelId: 'x' };
    const { container } = render(SessionEntry, { props: { entry, model: model([entry]) } });
    expect(container.querySelector('#entry-m.model-change')?.textContent).toContain('p/x');

    cleanup();
    const implicit = {
      id: 'm2',
      type: 'model_change',
      provider: 'p',
      modelId: 'x',
      implicit: true,
    };
    const { container: c2 } = render(SessionEntry, {
      props: { entry: implicit, model: model([implicit]) },
    });
    expect(c2.querySelector('#entry-m2')).toBeNull();
  });

  it('shows the copy-message button only in the live app', () => {
    const entry = { id: 'u', type: 'message', message: { role: 'user', content: 'hello' } };
    const { container } = render(SessionEntry, {
      props: { entry, model: model([entry]), live: true },
    });
    const buttons = [...container.querySelectorAll('#entry-u > button')];
    expect(buttons.map((button) => button.className)).toEqual([
      'fork-btn',
      'label-btn',
      'copy-message-btn',
      'copy-link-btn',
    ]);
    expect(container.querySelector('.copy-message-btn').getAttribute('aria-label')).toBe(
      'Copy message',
    );

    cleanup();
    const { container: exported } = render(SessionEntry, {
      props: { entry, model: model([entry]), live: false },
    });
    expect(exported.querySelector('.copy-message-btn')).toBeNull();
  });

  it('folds the swarm rules only in the first message of the session', () => {
    const message = (id, text) => ({
      type: 'message',
      id,
      message: { role: 'user', content: text },
    });
    const withRules = (text) =>
      `[Swarm rules from pi-web. The message is not part of them.]\n${text}\n[End of the swarm rules]\n\nDo it`;
    const first = message('a', withRules('You lead a swarm.'));
    const later = message('b', withRules('The user allowed everything.'));
    const shown = (entry, rest = {}) =>
      render(SessionEntry, { props: { entry, model: { mergedEntries: [first, later], ...rest } } })
        .container;
    expect(shown(first).querySelector('details p')).toHaveTextContent('You lead a swarm.');
    const second = shown(later);
    expect(second.querySelector('details')).toBeNull();
    expect(second).toHaveTextContent('The user allowed everything.');
    // Not known yet which one is the first.
    expect(shown(first, { isOutlineMissing: true }).querySelector('details')).toBeNull();
  });
});
