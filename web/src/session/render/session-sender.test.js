import { describe, expect, it } from 'vitest';
import { splitSender } from './session-sender.js';

describe('splitSender', () => {
  it.each([
    ['[Sent by the session "Release 2.4" (019e-ab)]\n\nHi', 'Release 2.4', 'Hi'],
    ['[Sent by the session (019e-ab)]\n\nHi', '019e-ab', 'Hi'],
    ['[Sent by the session (019e-ab)]', '019e-ab', ''],
    ['Hi', '', 'Hi'],
    ['/skill:review [Sent by the session (019e-ab)]', '019e-ab', '/skill:review'],
    ['<skill>x</skill>\n\n[Sent by the session (019e-ab)]', '019e-ab', '<skill>x</skill>'],
    ['Hi [Sent by the session (a)]', '', 'Hi [Sent by the session (a)]'],
  ])('%j', (message, sender, text) => {
    expect(splitSender(message)).toEqual({ sender, text });
  });
});
