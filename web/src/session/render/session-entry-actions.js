// Per-message DOM/clipboard actions for the message pane (download JSONL, build
// a share URL, copy to clipboard). Extracted from session-entry-renderer.js
// during its decomposition into Svelte components. These are utilities, not view
// rendering — the live content runtime + export wire them to the delegated
// copy/download controls.

import { withoutSender } from './session-sender.js';
import { apiUrl, pageUrl } from '../../shared/machine.js';
import { setIconElement, Check } from '../../shared/icons.js';
import { copyToClipboard as writeClipboard } from '../../shared/clipboard.js';

// Live download: the server streams the stored session file, which keeps the
// fields /api/session strips for the browser (diagnostics, signatures).
export function downloadSessionFile(sessionId, { machineId, documentImpl = document } = {}) {
  const a = documentImpl.createElement('a');
  a.href = apiUrl(`/api/session/raw?id=${encodeURIComponent(sessionId)}`, machineId);
  a.download = sessionId;
  documentImpl.body.appendChild(a);
  a.click();
  documentImpl.body.removeChild(a);
}

// Export download (no server): rebuild JSONL from the embedded header + entries.
// Build a link to a message: ?id=<session>&leafId=<leaf>&targetId=<entry>.
export function buildShareUrl(
  entryId,
  {
    windowImpl = window,
    getCurrentLeafId = () => '',
    URLImpl = URL,
    sessionId = '',
    machineId,
  } = {},
) {
  const { href } = windowImpl.location;
  // The live view passes its own session and machine; the address names the next
  // ones while a switch is still loading them.
  const url = new URLImpl(pageUrl('/session', machineId), href);
  const params = new URLSearchParams();
  const id = sessionId || new URLImpl(href).searchParams.get('id');
  if (id) params.set('id', id);
  params.set('leafId', getCurrentLeafId());
  params.set('targetId', entryId);

  url.search = params.toString();
  return url.toString();
}

// The text a reader sees in a user or assistant message: its text blocks,
// without thinking, tool calls or images.
export function messageText(entry) {
  const message = entry?.type === 'message' ? entry.message : null;
  if (message?.role !== 'user' && message?.role !== 'assistant') return '';
  if (typeof message.content === 'string') return withoutSender(message.content.trim());
  if (!Array.isArray(message.content)) return '';
  const text = message.content
    .filter((block) => block?.type === 'text' && block.text?.trim())
    .map((block) => block.text.trim())
    .join('\n\n');
  return message.role === 'user' ? withoutSender(text) : text;
}

// Copy text to the clipboard (with an execCommand fallback for HTTP) and flash
// the button with a check icon.
export async function copyToClipboard(
  text,
  button,
  { documentImpl = document, navigatorImpl = navigator } = {},
) {
  const success = await writeClipboard(text, { documentImpl, navigatorImpl });

  if (success && button) {
    const originalChildren = Array.from(button.childNodes).map((node) => node.cloneNode(true));
    setIconElement(button, Check, { size: 13, documentImpl });
    button.classList.add('copied');
    setTimeout(() => {
      button.replaceChildren(...originalChildren.map((node) => node.cloneNode(true)));
      button.classList.remove('copied');
    }, 1500);
  }
}
