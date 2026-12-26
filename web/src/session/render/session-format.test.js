import { describe, expect, it } from 'vitest';
import {
  escapeHtml,
  formatToolCall,
  getTreeNodeDisplayHtml,
  shortenPath,
  truncate,
} from './session-format.js';
import { extractContent } from '../tree/session-filter.js';

describe('session format helpers', () => {
  it('shortens home paths and formats common tool calls', () => {
    expect(shortenPath('/Users/alice/project/file')).toBe('~/project/file');
    expect(shortenPath('/home/bob/project')).toBe('~/project');
    expect(formatToolCall('read', { path: '/Users/a/x', offset: 3, limit: 2 })).toBe(
      '[read: ~/x:3-4]',
    );
    expect(formatToolCall('bash', { command: 'echo hello\nworld' })).toBe(
      '[bash: echo hello world]',
    );
  });

  it('escapes and truncates strings', () => {
    expect(escapeHtml('<x>')).toBe('&lt;x&gt;');
    expect(escapeHtml(`"'&`)).toBe('&quot;&#39;&amp;');
    expect(escapeHtml(null)).toBe('');
    expect(truncate('abcdef', 3)).toBe('abc...');
  });

  const hostile = '<img src=x onerror=alert(1)>';
  it.each([
    ['tool name', { type: 'message', message: { role: 'toolResult', toolName: hostile } }],
    ['role', { type: 'message', message: { role: hostile } }],
    ['model', { type: 'model_change', modelId: hostile }],
    ['thinking level', { type: 'thinking_level_change', thinkingLevel: hostile }],
    ['entry type', { type: hostile }],
  ])('escapes the %s in the outline', (_, entry) => {
    expect(getTreeNodeDisplayHtml(entry, '', { extractContent })).not.toContain('<img');
  });

  it('renders tree display html for messages and tool results', () => {
    const toolCallMap = new Map([['tc1', { name: 'ls', arguments: { path: '/tmp' } }]]);
    expect(
      getTreeNodeDisplayHtml({ type: 'message', message: { role: 'user', content: 'hi' } }, 'L', {
        extractContent,
      }),
    ).toContain('[L]');
    expect(
      getTreeNodeDisplayHtml(
        {
          type: 'message',
          message: { role: 'assistant', content: [{ type: 'text', text: 'answer' }] },
        },
        undefined,
        { extractContent },
      ),
    ).toContain('assistant:');
    expect(
      getTreeNodeDisplayHtml(
        { type: 'message', message: { role: 'toolResult', toolCallId: 'tc1' } },
        undefined,
        { extractContent, toolCallMap },
      ),
    ).toContain('[ls: /tmp]');
  });
});
