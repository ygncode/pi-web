// The line pi-web-ctl puts before a message that one session sends to another, and
// after a skill (sender_mark in pi_web.py), so that it does not look like the user's own.
const LINE = String.raw`\[Sent by the session (?:"([^"\n]*)" )?\(([\w-]+)\)\]`;
// pi-web puts this one before a message of another computer (controlMark in control_jobs.go).
const COMPUTER =
  /^\[Sent from the computer "([^"\n]*)"(?:, by the session "([^"\n]*)")?(?: \([A-Z0-9]+\))?\]\s*/;
const BEFORE = new RegExp(`^${LINE}\\s*`);
const AFTER = new RegExp(`\\n\\n${LINE}\\s*$`);
const AFTER_SKILL = new RegExp(` ${LINE}\\s*$`);

// The lines around what pi-web puts before the first message in a swarm, or after a skill
// (internal/sessions/sender.go). pi-web lets no other text have them.
const RULES_BEGIN = '[Swarm rules from pi-web. The message is not part of them.]\n';
const RULES_END = '\n[End of the swarm rules]';

// { rules, text }: rules is '' without them.
export function splitRules(message) {
  const whole = message.trim();
  const isBefore = whole.startsWith(RULES_BEGIN);
  const begin = isBefore ? 0 : whole.lastIndexOf(RULES_BEGIN);
  const end = isBefore ? whole.indexOf(RULES_END) : whole.length - RULES_END.length;
  if (begin < 0 || end < begin || (!isBefore && !whole.endsWith(RULES_END))) {
    return { rules: '', text: message };
  }
  return {
    rules: whole.slice(begin + RULES_BEGIN.length, end),
    text: isBefore ? whole.slice(end + RULES_END.length).trim() : whole.slice(0, begin).trim(),
  };
}

// { sender, text }: sender is the name of the session, or its id without one,
// and '' for the user's own message.
export function splitSender(message) {
  const fromComputer = COMPUTER.exec(message);
  if (fromComputer) {
    const [line, computer, session] = fromComputer;
    return {
      sender: session ? `${session} (${computer})` : computer,
      text: message.slice(line.length),
    };
  }
  const match =
    BEFORE.exec(message) ||
    AFTER.exec(message) ||
    (/^\/skill:\S+ \[/.test(message) && AFTER_SKILL.exec(message));
  if (!match) return { sender: '', text: message };
  return { sender: match[1] || match[2], text: message.replace(match[0], () => '') };
}

// For text the user takes over: he sends it himself then. Also without the rules, which
// pi-web puts there again.
export const withoutSender = (message) => splitSender(splitRules(message).text).text;
