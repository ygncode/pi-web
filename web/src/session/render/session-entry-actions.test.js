import { describe, expect, it, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import { buildShareUrl, copyToClipboard, messageText } from './session-entry-actions.js';

function dom(url = 'https://example.test/session?id=s') {
  return new JSDOM('<body></body>', { url });
}

describe('session-entry-actions', () => {
  it('builds share urls with the current leaf id + target', () => {
    const { window } = dom();
    const url = buildShareUrl('target', {
      documentImpl: window.document,
      windowImpl: window,
      getCurrentLeafId: () => 'leaf',
      URLImpl: window.URL,
      machineId: '',
    });
    expect(url).toContain('leafId=leaf');
    expect(url).toContain('targetId=target');
  });

  it('preserves the session id query param in the share url', () => {
    const { window } = dom();
    const url = buildShareUrl('target', {
      documentImpl: window.document,
      windowImpl: window,
      getCurrentLeafId: () => 'leaf',
      URLImpl: window.URL,
      machineId: '',
    });
    expect(url).toContain('id=s');
    expect(url).toContain('leafId=leaf');
    expect(url).toContain('targetId=target');
  });

  it('links to the given session rather than the one in the URL', () => {
    const { window } = dom('https://example.test/session?id=next');
    const url = buildShareUrl('target', {
      documentImpl: window.document,
      windowImpl: window,
      getCurrentLeafId: () => 'leaf',
      URLImpl: window.URL,
      machineId: '',
      sessionId: 'shown',
    });
    expect(new window.URL(url).searchParams.get('id')).toBe('shown');
  });

  it('links to the given machine rather than the one in the address', () => {
    const { window } = dom('https://example.test/m/pirc/session?id=s');
    const link = (machineId) =>
      buildShareUrl('target', {
        windowImpl: window,
        URLImpl: window.URL,
        sessionId: 's',
        machineId,
      });
    expect(link('')).toBe('https://example.test/session?id=s&leafId=&targetId=target');
    expect(link('mini')).toBe('https://example.test/m/mini/session?id=s&leafId=&targetId=target');
  });

  it('copies with clipboard feedback', async () => {
    const { window } = dom('https://example.test/');
    window.document.body.innerHTML = '<button>copy</button>';
    const writeText = vi.fn(() => Promise.resolve());
    const button = window.document.querySelector('button');
    await copyToClipboard('x', button, {
      documentImpl: window.document,
      navigatorImpl: { clipboard: { writeText } },
    });
    expect(writeText).toHaveBeenCalledWith('x');
    expect(button.classList.contains('copied')).toBe(true);
  });
});

describe('messageText', () => {
  const message = (role, content) => ({ type: 'message', id: 'e', message: { role, content } });

  it.each([
    ['user string content', message('user', '  hello  '), 'hello'],
    [
      'assistant text blocks without thinking or tool calls',
      message('assistant', [
        { type: 'thinking', thinking: 'secret' },
        { type: 'text', text: 'First.' },
        { type: 'toolCall', name: 'bash', arguments: {} },
        { type: 'text', text: '  ' },
        { type: 'text', text: 'Second.' },
      ]),
      'First.\n\nSecond.',
    ],
    [
      'user text beside an image',
      message('user', [{ type: 'image' }, { type: 'text', text: 'see' }]),
      'see',
    ],
    ['tool results', message('toolResult', [{ type: 'text', text: 'output' }]), ''],
    ['non-message entries', { type: 'model_change', id: 'm' }, ''],
    ['missing entries', undefined, ''],
  ])('%s', (_name, entry, expected) => {
    expect(messageText(entry)).toBe(expected);
  });
});

describe('messageText of a message from another session', () => {
  it.each([
    ['[Sent by the session (019e-ab)]\n\nHi', 'Hi'],
    [[{ type: 'text', text: '[Sent by the session (019e-ab)]\n\nHi' }], 'Hi'],
  ])('%j', (content, text) => {
    expect(messageText({ type: 'message', message: { role: 'user', content } })).toBe(text);
  });
});
