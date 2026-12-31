// Before the first paint: the theme of the public page that linked here
// (#theme=auto|dark|light|nord|dracula), which is never saved, else the built-in theme
// last used in this browser, if it needs no file. Otherwise light or dark as the device.
(function () {
  var themes = ['dark', 'light', 'nord', 'dracula'];
  var chosen = new URLSearchParams(location.hash.slice(1)).get('theme');
  if (chosen !== 'auto' && !themes.includes(chosen)) {
    try { chosen = localStorage.getItem('pi-web-theme'); } catch {}
  }
  if (!themes.includes(chosen)) chosen = '';
  var dark = matchMedia('(prefers-color-scheme: dark)');
  function apply() {
    document.documentElement.dataset.theme = chosen || (dark.matches ? 'dark' : 'light');
    document.querySelector('meta[name="theme-color"]').content =
      getComputedStyle(document.documentElement).getPropertyValue('--body-bg').trim();
  }
  apply();
  dark.addEventListener('change', apply);
})();
