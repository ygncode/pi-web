// Writes pi session entries the way pi does: one JSON line each, chained by parentId.
import { randomBytes, randomUUID } from 'node:crypto';

const newId = () => randomBytes(4).toString('hex');

export const thought = (thinking) => ({ type: 'thinking', thinking });
export const text = (value) => ({ type: 'text', text: value });
export const call = (name, args) => ({ type: 'toolCall', id: `call_${newId()}`, name, arguments: args });

export function header(cwd, at) {
  return {
    type: 'session',
    version: 3,
    id: randomUUID(),
    timestamp: new Date(at).toISOString(),
    cwd,
  };
}

export function entry(type, parentId, at, fields) {
  return { type, id: newId(), parentId, timestamp: new Date(at).toISOString(), ...fields };
}

export const message = (parentId, at, fields) =>
  entry('message', parentId, at, { message: { ...fields, timestamp: at } });

let contextTokens = 18_000;
export function assistant(parentId, at, content, { provider, modelId }) {
  contextTokens = contextTokens > 90_000 ? 18_000 : contextTokens + 1_900;
  const output = 220 + content.length * 90;
  return message(parentId, at, {
    role: 'assistant',
    content,
    provider,
    model: modelId,
    stopReason: content.some(({ type }) => type === 'toolCall') ? 'toolUse' : 'stop',
    usage: {
      input: 640,
      output,
      cacheRead: contextTokens,
      cacheWrite: 900,
      totalTokens: contextTokens + output + 1_540,
      cost: { input: 0.002, output: 0.005, cacheRead: 0.004, cacheWrite: 0.002, total: 0.013 },
    },
  });
}

export const toolResult = (parentId, at, { id, name }, { output, durationMs, isError = false, diff }) =>
  message(parentId, at, {
    role: 'toolResult',
    toolCallId: id,
    toolName: name,
    content: [text(output)],
    isError,
    durationMs,
    ...(diff && { details: { diff } }),
  });
