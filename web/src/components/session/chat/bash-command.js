// Whether what was typed runs as a shell command: the rule of pi's own editor.
// "!command" runs it, "!!command" runs it without showing the output to the
// model, and an exclamation mark alone is a message.
export function parseBashCommand(typed) {
  const text = String(typed ?? '').trim();
  if (!text.startsWith('!')) return null;
  const excludeFromContext = text.startsWith('!!');
  const command = text.slice(excludeFromContext ? 2 : 1).trim();
  return command ? { command, excludeFromContext } : null;
}
