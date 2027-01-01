// The logo from the first HTML (internal/ui/embedded/app.html), which covers the page
// until there is something to see. Nothing brings it back until the next page load.

import { t } from './i18n.js';
import { paintThemeBackground } from './theme.js';

// It takes 160 ms, and longer while the session is being rendered.
const LONGEST_FADE_MS = 1000;

/** Shows the page around the logo, which stays while the first session loads. */
export function uncoverStartLogo() {
  const logo = document.getElementById('start-logo');
  if (!logo || logo.classList.contains('leaving')) return;
  logo.classList.add('uncovered');
  paintThemeBackground(window, document);
}

export function leaveStartLogo() {
  const logo = document.getElementById('start-logo');
  if (!logo || logo.classList.contains('leaving')) return;
  logo.classList.add('leaving');
  paintThemeBackground(window, document);
  // Rendering the session delays the fade, so a timer could cut it off.
  const fade = (logo.getAnimations?.() ?? []).map((animation) => animation.finished);
  Promise.allSettled(fade).then(() => logo.remove());
  // Safari can leave a fade at its start for good, and the logo would cover the page.
  setTimeout(() => logo.remove(), LONGEST_FADE_MS);
  rememberStartTexts();
}

// For a later start on which this code does not arrive (see start_logo.go).
function rememberStartTexts() {
  const texts = {
    failed: t('start.failed'),
    slow: t('start.slow'),
    hint: t('start.hint'),
    loading: t('start.loading'),
    retry: t('start.retry'),
  };
  try {
    localStorage.setItem('pi-web-start-texts', JSON.stringify(texts));
  } catch {
    // Storage is blocked: those texts stay English.
  }
}
