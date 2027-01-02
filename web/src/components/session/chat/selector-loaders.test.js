import { describe, expect, it, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import { chatSessionId, createChatSelectorLoaders } from './selector-loaders.js';

function setupDom(url = 'http://localhost/session?id=url-session') {
  return new JSDOM(
    '<body><form id="pi-chat-composer" data-session-id="form-session"></form></body>',
    { url },
  );
}

describe('chat selector loaders', () => {
  it('takes the session id from the composer form, not the URL', () => {
    const dom = setupDom('http://localhost/session?id=url-session');
    expect(chatSessionId({ documentImpl: dom.window.document })).toBe('form-session');
  });

  it('has no session id without a composer form', () => {
    const dom = new JSDOM('<body></body>', { url: 'http://localhost/session?id=url-session' });
    expect(chatSessionId({ documentImpl: dom.window.document })).toBe('');
  });

  it('passes explicit dependencies to selector setup functions', () => {
    const dom = setupDom();
    const getEntries = () => [{ id: 'e1' }];
    const chatApi = {};
    const escapeHtml = vi.fn((text) => text);
    const setModelLabel = vi.fn();
    const setChatStatus = vi.fn();
    const setThinkingLabel = vi.fn();
    const setKnownModelLabel = vi.fn();
    const getKnownModelLabel = vi.fn(() => 'known model');
    const setCurrentModelForThinking = vi.fn();
    const setWorkerModelUpdate = vi.fn();
    const currentModel = { provider: 'openai', id: 'gpt-4o' };
    const getKnownThinkingLevel = vi.fn(() => 'high');
    const setKnownThinkingLevel = vi.fn();

    const modelApi = { open: vi.fn() };
    const thinkingApi = { cycle: vi.fn() };
    const slashApi = { handleKeydown: vi.fn() };
    const mentionApi = { handleKeydown: vi.fn() };
    const setupModelSelector = vi.fn(() => modelApi);
    const setupThinkingLevelSelector = vi.fn(() => thinkingApi);
    const setupSlashCommands = vi.fn(() => slashApi);
    const setupMentionAutocomplete = vi.fn(() => mentionApi);

    const loaders = createChatSelectorLoaders({
      documentImpl: dom.window.document,
      windowImpl: dom.window,
      getEntries,
      chatApi,
      escapeHtml,
      modelSelector: { setupModelSelector },
      thinkingSelector: { setupThinkingLevelSelector },
      slashSelector: { setupSlashCommands },
      mentionSelector: { setupMentionAutocomplete },
      setModelLabel,
      setChatStatus,
      setThinkingLabel,
      setKnownModelLabel,
      getKnownModelLabel,
      setCurrentModelForThinking,
      setWorkerModelUpdate,
      getCurrentModelForThinking: () => currentModel,
      getKnownThinkingLevel,
      setKnownThinkingLevel,
    });

    expect(loaders.loadModelSelector()).toBe(modelApi);
    expect(setupModelSelector.mock.calls[0][0]).toMatchObject({
      documentImpl: dom.window.document,
      sessionId: 'form-session',
      getEntries,
      chatApi,
      escapeHtml,
      setModelLabel,
      setChatStatus,
      setKnownModelLabel,
      getKnownModelLabel,
      setCurrentModelForThinking,
      setWorkerModelUpdate,
    });

    expect(loaders.loadThinkingSelector()).toBe(thinkingApi);
    const thinkingOpts = setupThinkingLevelSelector.mock.calls[0][0];
    expect(thinkingOpts).toMatchObject({
      documentImpl: dom.window.document,
      windowImpl: dom.window,
      sessionId: 'form-session',
      getEntries,
      chatApi,
      setThinkingLabel,
      setChatStatus,
      getKnownThinkingLevel,
      setKnownThinkingLevel,
    });
    expect(thinkingOpts.getCurrentModel()).toBe(currentModel);

    expect(loaders.loadSlashSelector()).toBe(slashApi);
    expect(setupSlashCommands.mock.calls[0][0]).toMatchObject({
      documentImpl: dom.window.document,
      sessionId: 'form-session',
      chatApi,
      escapeHtml,
    });

    expect(loaders.loadMentionSelector()).toBe(mentionApi);
    expect(setupMentionAutocomplete.mock.calls[0][0]).toMatchObject({
      documentImpl: dom.window.document,
      windowImpl: dom.window,
      sessionId: 'form-session',
      chatApi,
      escapeHtml,
    });
  });

  it('returns noop key handlers when optional selector APIs are absent', () => {
    const dom = setupDom();
    const loaders = createChatSelectorLoaders({
      documentImpl: dom.window.document,
      windowImpl: dom.window,
      modelSelector: { setupModelSelector: vi.fn() },
      thinkingSelector: { setupThinkingLevelSelector: vi.fn() },
      slashSelector: null,
      mentionSelector: {},
    });

    expect(loaders.loadSlashSelector().handleKeydown()).toBe(false);
    expect(loaders.loadMentionSelector().handleKeydown()).toBe(false);
  });
});
