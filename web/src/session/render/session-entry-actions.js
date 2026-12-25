// Per-message DOM/clipboard actions for the message pane (download JSONL, build
// a share URL, copy to clipboard). Extracted from session-entry-renderer.js
// during its decomposition into Svelte components. These are utilities, not view
// rendering — the live content runtime + export wire them to the delegated
// copy/download controls.

import { apiUrl } from '../../shared/machine.js';
import { setIconElement, Check } from '../../shared/icons.js';
import { copyToClipboard as writeClipboard } from '../../shared/clipboard.js';

// Live download: the server streams the stored session file, which keeps the
// fields /api/session strips for the browser (diagnostics, signatures).
export function downloadSessionFile(sessionId, { documentImpl = document } = {}) {
  const a = documentImpl.createElement('a');
  a.href = apiUrl(`/api/session/raw?id=${encodeURIComponent(sessionId)}`);
  a.download = sessionId;
  documentImpl.body.appendChild(a);
  a.click();
  documentImpl.body.removeChild(a);
}

// Export download (no server): rebuild JSONL from the embedded header + entries.
export function downloadSessionJson({
  entries = [],
  header = null,
  documentImpl = document,
  URLImpl = URL,
  BlobImpl = Blob,
} = {}) {
  const lines = [];
  if (header) lines.push(JSON.stringify({ type: 'header', ...header }));
  for (const entry of entries) lines.push(JSON.stringify(entry));
  const blob = new BlobImpl([lines.join('\n')], { type: 'application/x-ndjson' });
  const url = URLImpl.createObjectURL(blob);
  const a = documentImpl.createElement('a');
  a.href = url;
  a.download = `${header?.id || 'session'}.jsonl`;
  documentImpl.body.appendChild(a);
  a.click();
  documentImpl.body.removeChild(a);
  URLImpl.revokeObjectURL(url);
}

// Build a shareable URL for a message: base?gistId&leafId=<leaf>&targetId=<entry>.
export function buildShareUrl(
  entryId,
  {
    documentImpl = document,
    windowImpl = window,
    getCurrentLeafId = () => '',
    URLImpl = URL,
    sessionId = '',
  } = {},
) {
  const baseUrlMeta = documentImpl.querySelector('meta[name="pi-share-base-url"]');
  const baseUrl = baseUrlMeta ? baseUrlMeta.content : windowImpl.location.href.split('?')[0];

  const url = new URLImpl(windowImpl.location.href);
  // The gist id is the first query param without a value (e.g. ?abc123).
  const gistId = Array.from(url.searchParams.keys()).find((k) => !url.searchParams.get(k));

  const params = new URLSearchParams();
  // The live view passes its own session; the URL names the next one while a
  // switch is still loading it.
  const id = sessionId || url.searchParams.get('id');
  if (id) params.set('id', id);
  params.set('leafId', getCurrentLeafId());
  params.set('targetId', entryId);

  if (baseUrlMeta) return `${baseUrl}&${params.toString()}`;
  url.search = gistId ? `?${gistId}&${params.toString()}` : `?${params.toString()}`;
  return url.toString();
}

// The text a reader sees in a user or assistant message: its text blocks,
// without thinking, tool calls or images.
export function messageText(entry) {
  const message = entry?.type === 'message' ? entry.message : null;
  if (message?.role !== 'user' && message?.role !== 'assistant') return '';
  if (typeof message.content === 'string') return message.content.trim();
  if (!Array.isArray(message.content)) return '';
  return message.content
    .filter((block) => block?.type === 'text' && block.text?.trim())
    .map((block) => block.text.trim())
    .join('\n\n');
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
