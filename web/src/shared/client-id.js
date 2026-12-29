/**
 * An id chosen by the browser and kept by the server, so that sending something again
 * after a lost answer updates it and does not create it twice.
 */
export function newClientId(prefix) {
  // crypto.randomUUID() is missing on plain http.
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return `${prefix}-` + Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}
