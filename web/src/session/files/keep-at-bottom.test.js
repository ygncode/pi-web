import { tick } from 'svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { isAtBottom, scrollToBottom } from '../live/live-scroll.js';
import { keepAtBottom } from './keep-at-bottom.js';

vi.mock('../live/live-scroll.js', () => ({ isAtBottom: vi.fn(), scrollToBottom: vi.fn() }));

const nextTask = () => new Promise((resolve) => setTimeout(resolve));

describe('keepAtBottom', () => {
  beforeEach(async () => {
    await nextTask();
    vi.clearAllMocks();
  });

  it('leaves alone who reads further up', async () => {
    isAtBottom.mockReturnValue(false);
    keepAtBottom();
    await tick();
    expect(scrollToBottom).not.toHaveBeenCalled();
  });

  it('stays for every file that arrives at once, and looks again for the next', async () => {
    isAtBottom.mockReturnValueOnce(true).mockReturnValue(false);
    keepAtBottom();
    // The first one has made the chat longer by now.
    keepAtBottom();
    await tick();
    expect(scrollToBottom).toHaveBeenCalledTimes(2);

    await nextTask();
    keepAtBottom();
    await tick();
    expect(scrollToBottom).toHaveBeenCalledTimes(2);
  });
});
