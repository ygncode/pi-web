// Footer lines pi extensions publish with ctx.ui.setStatus (background tasks,
// quota, token speed, ...). Worker-status polling replaces the list; the popup
// dismisses lines through the server so every browser on the session agrees.
// Dismissing only hides a line, until the extension publishes different text.
import { apiUrl } from '../../../shared/machine.js';

export class ExtensionStatusStore {
  statuses = $state([]);

  constructor({ sessionId = '', machineId, fetchImpl = globalThis.fetch?.bind(globalThis) } = {}) {
    this.sessionId = sessionId;
    this.machineId = machineId;
    this.fetchImpl = fetchImpl;
  }

  replace = (statuses) => {
    this.statuses = Array.isArray(statuses) ? statuses : [];
  };

  // An empty key dismisses every line.
  dismiss = async (key = '') => {
    const previous = this.statuses;
    this.statuses = key ? previous.filter((status) => status.key !== key) : [];
    try {
      const response = await this.fetchImpl(
        apiUrl(
          `/api/extension-status/dismiss?id=${encodeURIComponent(this.sessionId)}`,
          this.machineId,
        ),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key }),
        },
      );
      if (!response.ok) throw new Error(`dismiss failed: ${response.status}`);
      const data = await response.json();
      this.replace(data.extensionStatuses);
    } catch {
      this.statuses = previous;
    }
  };
}
