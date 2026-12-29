// Whether a message whose answer got lost has arrived: after the app was closed, or
// when the connection broke while the page stayed open.
import { apiUrl } from '../../../shared/machine.js';
import { countSaid, isSameMessage } from './steer-queue.js';

// pi takes seconds to start. Until then an accepted message is neither in the
// session nor in the queue, and the session only counts as running.
const WAIT_MS = 10_000;
const LOOK_AGAIN_MS = 500;

/**
 * False for a failed request that may have done its work all the same: there was no
 * answer, or only one from something in between, such as our own hub.
 */
export function isRefusal({ status }, data) {
  return status >= 400 && (status < 500 || (!!data?.error && data.code !== 'machine_offline'));
}

/**
 * True when the message is in the session, its queue, or waiting in pi. False when it is not, and also
 * when that cannot be found out in time.
 *
 * `sent.lastEntryId` is the last entry before it, and `sent.pending` how many of the
 * same messages were waiting then.
 */
export async function wasDelivered(sent, { machineId, findSessionId }) {
  let isOver = false;

  async function look() {
    const sessionId = await findSessionId();
    if (!sessionId) return false;
    const get = async (path, query = '') => {
      const url = apiUrl(`${path}?id=${encodeURIComponent(sessionId)}${query}`, machineId);
      const response = await window.fetch(url, { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    };
    // In the order a message goes through them, so that it cannot slip past.
    const { items = [] } = await get('/api/chat/queue');
    const { state, bashOnly, steering = [] } = await get('/api/worker-status');
    let { entries = [] } = await get('/api/session', '&paginate=1');
    // Without the entry before it, an older message of the same text would count.
    if (sent.lastEntryId && !entries.some(({ id }) => id === sent.lastEntryId)) {
      ({ entries = [] } = await get('/api/session'));
    }
    // pi keeps a steer to itself until the current tool call has ended.
    const waiting = [...items.map((item) => item.message), ...steering];
    const waitingSame = waiting.filter((text) => isSameMessage(text, sent.message)).length;
    if (countSaid(entries, sent) + waitingSame > (sent.pending || 0)) return true;
    // A shell command can run for hours, and holds no message back.
    return state === 'running' && !bashOnly ? null : false;
  }

  async function lookUntilKnown() {
    while (!isOver) {
      const isThere = await look().catch(() => null);
      if (isThere !== null) return isThere;
      await new Promise((resolve) => setTimeout(resolve, LOOK_AGAIN_MS));
    }
    return false;
  }

  let timer;
  const tooLate = new Promise((resolve) => {
    timer = setTimeout(resolve, WAIT_MS, false);
  });
  const isThere = await Promise.race([lookUntilKnown(), tooLate]);
  isOver = true;
  clearTimeout(timer);
  return isThere;
}
