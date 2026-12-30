import { describe, expect, it } from 'vitest';
import { splitSender } from './session-sender.js';

describe('splitSender', () => {
  it.each([
    ['[From the session "Release 2.4" (019e-ab), not from the user]\n\nHi', 'Release 2.4', 'Hi'],
    ['[From the session (019e-ab), not from the user]\n\nHi', '019e-ab', 'Hi'],
    ['[From the session (019e-ab), not from the user]', '019e-ab', ''],
    ['Hi', '', 'Hi'],
    [
      '<skill>x</skill>\n\n[From the session (019e-ab), not from the user]',
      '019e-ab',
      '<skill>x</skill>',
    ],
    [
      'Hi [From the session (a), not from the user]',
      '',
      'Hi [From the session (a), not from the user]',
    ],
  ])('%j', (message, sender, text) => {
    expect(splitSender(message)).toEqual({ sender, text });
  });
});
