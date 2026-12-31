// The browser tab's title. Views overlap when one replaces another, and the
// notice about an unusable machine covers a session that stays mounted. So a view
// does not restore what it found: each says what it is called while it is there,
// and the newest one wins, a covering one first. One without a name yet must not
// leave the previous one's name in the tab.
const claims = [];

// The name under the icon of the installed app: another one on the website.
function appName() {
  return document.querySelector('meta[name="apple-mobile-web-app-title"]')?.content || 'Pi Web';
}

export function withAppName(title) {
  return `${title} — ${appName()}`;
}

function showTitle() {
  const top = claims.findLast((claim) => claim.covers) || claims.at(-1);
  if (top) document.title = top.title || appName();
}

export function claimTitle(title = '', { covers = false } = {}) {
  const claim = { title, covers };
  claims.push(claim);
  showTitle();
  return {
    set(next) {
      claim.title = next;
      showTitle();
    },
    release() {
      claims.splice(claims.indexOf(claim), 1);
      showTitle();
    },
  };
}
