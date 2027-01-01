import { describe, expect, it } from 'vitest';
import { splitRules, splitSender } from './session-sender.js';

describe('splitSender', () => {
  it.each([
    ['[Sent by the session "Release 2.4" (019e-ab)]\n\nHi', 'Release 2.4', 'Hi'],
    ['[Sent by the session (019e-ab)]\n\nHi', '019e-ab', 'Hi'],
    ['[Sent by the session (019e-ab)]', '019e-ab', ''],
    ['[Sent from the computer "win", by the session "Lead"]\n\nHi', 'Lead (win)', 'Hi'],
    ['[Sent from the computer "win" (AB12)]\n\nHi', 'win', 'Hi'],
    ['[Sent from the computer "win"]\n\nHi', 'win', 'Hi'],
    ['Hi', '', 'Hi'],
    ['/skill:review [Sent by the session (019e-ab)]', '019e-ab', '/skill:review'],
    ['<skill>x</skill>\n\n[Sent by the session (019e-ab)]', '019e-ab', '<skill>x</skill>'],
    ['Hi [Sent by the session (a)]', '', 'Hi [Sent by the session (a)]'],
  ])('%j', (message, sender, text) => {
    expect(splitSender(message)).toEqual({ sender, text });
  });
});

describe('splitRules', () => {
  const rules =
    '[Swarm rules from pi-web. The message is not part of them.]\nYou lead.\n- Split.\n[End of the swarm rules]';
  it.each([
    [`${rules}\n\nPlan it`, 'You lead.\n- Split.', 'Plan it'],
    [`<skill>x</skill>\n\n${rules}`, 'You lead.\n- Split.', '<skill>x</skill>'],
    [`Look at this: ${rules} and answer`, '', `Look at this: ${rules} and answer`],
    ['[Swarm rules from pi-web. No end', '', '[Swarm rules from pi-web. No end'],
    ['Hi', '', 'Hi'],
  ])('%j', (message, found, text) => {
    expect(splitRules(message)).toEqual({ rules: found, text });
  });
  it('leaves the sender of the message', () => {
    const { text } = splitRules(
      `${rules}\n\n[Sent by the session "Release" (019e-ab)]\n\nBuild it`,
    );
    expect(splitSender(text)).toEqual({ sender: 'Release', text: 'Build it' });
  });
  it('takes no time for a long message', () => {
    const start = performance.now();
    splitRules(`x${' '.repeat(200000)}y`);
    splitRules(`x${'\n'.repeat(200000)}y`);
    expect(performance.now() - start).toBeLessThan(200);
  });
});
