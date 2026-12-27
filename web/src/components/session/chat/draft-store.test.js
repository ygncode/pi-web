import { describe, expect, it, vi } from 'vitest';
import { addDraftToComposer, openDraft, returnDraft } from './draft-store.js';

const file = (name) => new File([name], name, { type: 'image/png' });
const quote = { id: 'q', original: 'quoted', note: '' };

describe('draft store', () => {
  it('keeps text, images and quotes for the same machine and session only', () => {
    const owner = { machineId: '', sessionId: 'one' };
    const image = file('a.png');
    openDraft(owner, vi.fn())({ text: 'draft', files: [image], textAttachments: [quote] });

    const onOtherMachine = vi.fn();
    openDraft({ machineId: 'pirc', sessionId: 'one' }, onOtherMachine)({});
    const onOtherSession = vi.fn();
    openDraft({ machineId: '', sessionId: 'two' }, onOtherSession)({});
    expect(onOtherMachine).not.toHaveBeenCalled();
    expect(onOtherSession).not.toHaveBeenCalled();

    const receive = vi.fn();
    openDraft(owner, receive)({});
    expect(receive).toHaveBeenCalledExactlyOnceWith({
      text: 'draft',
      files: [image],
      textAttachments: [quote],
    });

    const again = vi.fn();
    openDraft(owner, again);
    expect(again).not.toHaveBeenCalled();
  });

  it('puts returned content in front of a kept draft, without repeating files', () => {
    const owner = { machineId: '', sessionId: 'merge' };
    const image = file('a.png');
    returnDraft(owner, { text: 'typed later', files: [image] });
    returnDraft(owner, { text: 'failed send', files: [image] });
    const receive = vi.fn();
    openDraft(owner, receive);
    expect(receive).toHaveBeenCalledExactlyOnceWith({
      text: 'failed send\n\ntyped later',
      files: [image],
      textAttachments: [],
    });
  });

  it('hands returned content to the composer that is open', () => {
    const owner = { machineId: 'pirc', sessionId: 'open' };
    const closed = vi.fn();
    openDraft(owner, closed)({});
    const open = vi.fn();
    openDraft(owner, open);
    returnDraft(owner, { text: 'back' });
    expect(closed).not.toHaveBeenCalled();
    expect(open).toHaveBeenCalledWith({ text: 'back' });
  });

  it('adds to a composer without overwriting it or moving the caret in the typed text', () => {
    const textarea = document.createElement('textarea');
    textarea.value = 'typing here';
    textarea.setSelectionRange(6, 6);
    const mine = file('mine.png');
    const theirs = file('theirs.png');
    const attachments = { files: () => [mine], textAttachments: () => [], restore: vi.fn() };
    addDraftToComposer({ text: 'back', files: [theirs] }, { textarea, attachments });
    expect(textarea.value).toBe('back\n\ntyping here');
    expect(textarea.value.slice(textarea.selectionStart)).toBe(' here');
    expect(attachments.restore).toHaveBeenCalledWith({
      files: [theirs, mine],
      textAttachments: [],
    });
  });
});
