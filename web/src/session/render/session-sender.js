// The line pi-web-ctl puts before a message that one session sends to another, and
// after a skill (sender_mark in pi_web.py), so that it does not look like the user's own.
const LINE = String.raw`\[Sent by the session (?:"([^"\n]*)" )?\(([\w-]+)\)\]`;
const BEFORE = new RegExp(`^${LINE}\\s*`);
const AFTER = new RegExp(`\\n\\n${LINE}\\s*$`);
const AFTER_SKILL = new RegExp(` ${LINE}\\s*$`);

// What pi-web puts before the first message in a swarm, or after a skill
// (internal/server/swarm_rules.go).
const RULES = /\[Swarm rules from pi-web\. [^\n]*\n([\s\S]*?)\n\[End of the swarm rules\]/;
const RULES_BEFORE = new RegExp(`^\\s*${RULES.source}\\s*`);
const RULES_AFTER = new RegExp(`\\s*${RULES.source}\\s*$`);

// { rules, text }: rules is '' without them.
export function splitRules(message) {
  const match = RULES_BEFORE.exec(message) || RULES_AFTER.exec(message);
  return match
    ? { rules: match[1], text: message.replace(match[0], () => '') }
    : { rules: '', text: message };
}

// { sender, text }: sender is the name of the session, or its id without one,
// and '' for the user's own message.
export function splitSender(whole) {
  const message = splitRules(whole).text;
  const match =
    BEFORE.exec(message) ||
    AFTER.exec(message) ||
    (/^\/skill:\S+ \[/.test(message) && AFTER_SKILL.exec(message));
  if (!match) return { sender: '', text: message };
  return { sender: match[1] || match[2], text: message.replace(match[0], () => '') };
}

// For text the user takes over: he sends it himself then. Also without the rules, which
// pi-web puts there again.
export const withoutSender = (message) => splitSender(message).text;
