// The line pi-web-ctl puts before a message that one session sends to another, and
// after a skill (sender_mark in pi_web.py), so that it does not look like the user's own.
const LINE = String.raw`\[Sent by the session (?:"([^"\n]*)" )?\(([\w-]+)\)\]`;
const BEFORE = new RegExp(`^${LINE}\\s*`);
const AFTER = new RegExp(`\\n\\n${LINE}\\s*$`);
const AFTER_SKILL = new RegExp(` ${LINE}\\s*$`);

// { sender, text }: sender is the name of the session, or its id without one,
// and '' for the user's own message.
export function splitSender(message) {
  const match =
    BEFORE.exec(message) ||
    AFTER.exec(message) ||
    (/^\/skill:\S+ \[/.test(message) && AFTER_SKILL.exec(message));
  if (!match) return { sender: '', text: message };
  return { sender: match[1] || match[2], text: message.replace(match[0], () => '') };
}

// For text the user takes over: he sends it himself then.
export const withoutSender = (message) => splitSender(message).text;
