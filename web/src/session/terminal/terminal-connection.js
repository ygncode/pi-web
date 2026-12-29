// The WebSocket of one terminal on screen. It reconnects by itself: the shell
// belongs to the server and outlives the connection.

const MAX_MESSAGE_BYTES = 128 * 1024; // The server closes the connection above 256 KiB.
const FIRST_RETRY_MS = 500;
const MAX_RETRY_MS = 5000;
const CONNECT_LIMIT_MS = 10_000;
const PING_EVERY_MS = 25_000;
// A phone that wakes up has a dead connection that nobody has told it about.
const PONG_LIMIT_MS = 4000;

/**
 * `size()` returns { cols, rows }. `onOutput(bytes, shown)` must call `shown` once
 * the output is on screen; the server waits for that before it sends much more.
 * `onMessage` gets the server's JSON messages, `onState` 'open' or 'lost'.
 * `stillRuns()` resolves to false once the terminal has ended, and rejects while
 * the server cannot be reached; `onGone` follows a false.
 */
export function connectTerminal({
  id,
  size,
  onOutput,
  onMessage,
  onState,
  onGone,
  stillRuns,
  WebSocketImpl = WebSocket,
  windowImpl = window,
}) {
  const viewer = Math.random().toString(36).slice(2);
  const encoder = new TextEncoder();
  let socket = null;
  let done = false;
  let failures = 0;
  let retryTimer = null;
  let aliveTimer = null;

  function open() {
    clearTimeout(retryTimer);
    retryTimer = null;
    const { cols, rows } = size();
    const url = new URL('/api/terminals/socket', windowImpl.location.href);
    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
    url.search = new URLSearchParams({ id, viewer, cols, rows });
    const current = new WebSocketImpl(url.href);
    socket = current;
    current.binaryType = 'arraybuffer';
    expectAnswer(CONNECT_LIMIT_MS);
    current.onopen = () => {
      if (current !== socket) return;
      clearTimeout(aliveTimer);
      onState('open');
    };
    current.onmessage = ({ data }) => {
      if (current !== socket) return;
      clearTimeout(aliveTimer);
      failures = 0;
      if (typeof data !== 'string') {
        onOutput(new Uint8Array(data), () => {
          if (current === socket) sendJSON({ type: 'ack', bytes: data.byteLength });
        });
        return;
      }
      const message = JSON.parse(data);
      if (message.type === 'exit') dispose();
      if (message.type !== 'pong') onMessage(message);
    };
    current.onclose = () => {
      if (current === socket) lost();
    };
  }

  function expectAnswer(limit) {
    clearTimeout(aliveTimer);
    aliveTimer = setTimeout(lost, limit);
  }

  function lost() {
    clearTimeout(aliveTimer);
    const old = socket;
    socket = null;
    old?.close();
    onState('lost');
    retryLater();
  }

  function retryLater() {
    retryTimer = setTimeout(retry, Math.min(MAX_RETRY_MS, FIRST_RETRY_MS * 2 ** failures++));
  }

  async function retry() {
    clearTimeout(retryTimer);
    retryTimer = null;
    let runs;
    try {
      runs = await stillRuns();
    } catch {
      if (!done) retryLater();
      return;
    }
    if (done) return;
    if (runs) {
      open();
    } else {
      dispose();
      onGone();
    }
  }

  function sendJSON(message) {
    if (socket?.readyState === 1) socket.send(JSON.stringify(message));
  }

  function check() {
    if (socket?.readyState !== 1) return;
    sendJSON({ type: 'ping' });
    expectAnswer(PONG_LIMIT_MS);
  }

  function onReturn() {
    if (windowImpl.document.visibilityState !== 'visible') return;
    if (retryTimer) retry();
    else check();
  }

  function dispose() {
    done = true;
    clearTimeout(retryTimer);
    clearTimeout(aliveTimer);
    clearInterval(pingTimer);
    windowImpl.document.removeEventListener('visibilitychange', onReturn);
    windowImpl.removeEventListener('online', onReturn);
    const old = socket;
    socket = null;
    old?.close();
  }

  const pingTimer = setInterval(check, PING_EVERY_MS);
  windowImpl.document.addEventListener('visibilitychange', onReturn);
  windowImpl.addEventListener('online', onReturn);
  open();

  return {
    /** Keystrokes while the connection is lost are dropped, not sent later. */
    send(data) {
      if (socket?.readyState !== 1) return;
      const bytes = typeof data === 'string' ? encoder.encode(data) : data;
      for (let at = 0; at < bytes.length; at += MAX_MESSAGE_BYTES) {
        socket.send(bytes.slice(at, at + MAX_MESSAGE_BYTES));
      }
    },
    resize: () => sendJSON({ type: 'resize', ...size() }),
    /** Gives the terminal the size of this window. */
    claim: () => sendJSON({ type: 'claim', ...size() }),
    dispose,
  };
}
