import { describe, expect, it } from 'vitest';
import { LiveCommands } from './live-commands.svelte.js';

const running = { command: 'npm test', state: 'running', startedAt: 100 };
const saved = {
  type: 'message',
  message: { role: 'bashExecution', command: 'npm test', timestamp: 250 },
};
const commandsOf = (live) => live.list.map(({ command }) => command);

describe('LiveCommands', () => {
  it('keeps a finished command until the page has its entry', () => {
    const model = { entries: [] };
    const live = new LiveCommands(model);
    expect(live.apply([running])).toBe(true);
    expect(live.apply([])).toBe(true);
    expect(commandsOf(live)).toEqual(['npm test']);
    live.settle();
    expect(commandsOf(live)).toEqual([]);
  });

  it('gives up on an entry that never comes', () => {
    let now = 0;
    const live = new LiveCommands({ entries: [] }, { now: () => now });
    live.apply([running]);
    live.apply([]);
    now = 5000;
    live.apply([]);
    expect(commandsOf(live)).toEqual([]);
  });

  it('never shows a command twice, but shows a repeated one', () => {
    const live = new LiveCommands({ entries: [saved] });
    live.apply([running]);
    expect(commandsOf(live)).toEqual([]);
    live.apply([{ ...running, startedAt: 300 }]);
    expect(commandsOf(live)).toEqual(['npm test']);
  });

  it('drops a failed command at once when the server does', () => {
    const live = new LiveCommands({ entries: [] });
    live.apply([{ ...running, state: 'failed' }]);
    live.apply([]);
    expect(commandsOf(live)).toEqual([]);
  });
});
