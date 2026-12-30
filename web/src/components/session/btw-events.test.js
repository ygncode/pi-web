import { expect, it, vi } from 'vitest';
import { wireBtwParentEvents, wireBtwSessionEvents } from './btw-events.js';

function fakeEventSource() {
  const listeners = new Map();
  return {
    addEventListener: (type, handler) => listeners.set(type, handler),
    emit: (type, data) => listeners.get(type)?.({ data }),
  };
}

it('wires session open, reload, chat-preview, queue, run and error events', () => {
  const eventSource = fakeEventSource();
  const handlers = {
    onOpen: vi.fn(),
    onReload: vi.fn(),
    onChatPreview: vi.fn(),
    onQueue: vi.fn(),
    onRun: vi.fn(),
    onError: vi.fn(),
  };
  wireBtwSessionEvents({ eventSource, ...handlers });

  eventSource.onopen();
  expect(handlers.onOpen).toHaveBeenCalledTimes(1);
  eventSource.onmessage({ data: 'noop' });
  eventSource.onmessage({ data: 'reload' });
  expect(handlers.onReload).toHaveBeenCalledTimes(1);
  eventSource.emit('chat-preview', JSON.stringify({ content: 'partial', done: false }));
  eventSource.emit('chat-preview', '{bad');
  expect(handlers.onChatPreview.mock.calls).toEqual([[{ content: 'partial', done: false }]]);
  eventSource.emit('run', JSON.stringify({ state: 'running', tool: 'bash' }));
  eventSource.emit('run', JSON.stringify({ state: 'idle' }));
  expect(handlers.onRun.mock.calls).toEqual([['idle']]);
  eventSource.emit('queue');
  expect(handlers.onQueue).toHaveBeenCalledTimes(1);
  eventSource.onerror();
  expect(handlers.onError).toHaveBeenCalledTimes(1);
});

it('wires parent open, btw-changed and error events', () => {
  const eventSource = fakeEventSource();
  const handlers = { onOpen: vi.fn(), onChanged: vi.fn(), onError: vi.fn() };
  wireBtwParentEvents({ eventSource, ...handlers });

  eventSource.onopen();
  expect(handlers.onOpen).toHaveBeenCalledTimes(1);
  eventSource.emit('btw-changed', JSON.stringify({ sessionId: 'btw-1.jsonl' }));
  eventSource.emit('btw-changed', JSON.stringify({}));
  eventSource.emit('btw-changed', '{bad');
  expect(handlers.onChanged.mock.calls).toEqual([['btw-1.jsonl'], ['']]);
  eventSource.onerror();
  expect(handlers.onError).toHaveBeenCalledTimes(1);
});
