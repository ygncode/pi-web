import { newClientId } from './client-id.js';

// Saves can overtake each other on their way. Each one carries this page's id and a
// rising number, so that the server keeps the last change and not the last arrival.
const page = newClientId('page');
let lastNumber = 0;

export function nextSettingsChange() {
  lastNumber += 1;
  return { page, number: lastNumber };
}
