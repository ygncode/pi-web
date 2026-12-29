// The session last used on this device, { machineId, sessionId }. In IndexedDB,
// because browsers write localStorage to disk seconds late and a killed app would
// open the session before it. Where storage is blocked nothing is remembered.

const READ_TIMEOUT_MS = 1000;

let opening = null;

function openDatabase() {
  opening ??= new Promise((resolve, reject) => {
    const request = globalThis.indexedDB.open('pi-web-last-session', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('last');
    request.onsuccess = () => {
      // iOS closes databases of an app in the background.
      request.result.onclose = () => (opening = null);
      resolve(request.result);
    };
    request.onerror = () => reject(request.error);
  });
  return opening;
}

export async function rememberLastSession(machineId, sessionId) {
  try {
    const db = await openDatabase();
    db.transaction('last', 'readwrite').objectStore('last').put({ machineId, sessionId }, 'last');
  } catch {
    // Blocked, or closed meanwhile: the next session tries again.
    opening = null;
  }
}

// Null when there is none, or one that makes no sense. The app waits for this, so a
// database that never answers must not hold it up for long.
export async function readLastSession() {
  const reading = openDatabase().then(
    (db) =>
      new Promise((resolve, reject) => {
        const request = db.transaction('last').objectStore('last').get('last');
        request.onsuccess = () => {
          const { machineId, sessionId } = request.result || {};
          const isValid = typeof machineId === 'string' && typeof sessionId === 'string';
          resolve(isValid ? { machineId, sessionId } : null);
        };
        request.onerror = () => reject(request.error);
      }),
  );
  const tooLate = new Promise((resolve) => setTimeout(resolve, READ_TIMEOUT_MS, null));
  return Promise.race([reading, tooLate]).catch(() => null);
}
