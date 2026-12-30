// The line pi-web-ctl puts before a message that one session sends to another
// (sender_mark in pi_web.py), so that it does not look like the user's own.
const SENDER = /^\[From the session (?:"([^"\n]*)" )?\(([\w-]+)\), not from the user\]\s*/;

// { sender, text }: sender is the name of the session, or its id without one,
// and '' for the user's own message.
export function splitSender(message) {
  const match = SENDER.exec(message);
  if (!match) return { sender: '', text: message };
  return { sender: match[1] || match[2], text: message.slice(match[0].length) };
}
