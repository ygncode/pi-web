// Before the first paint: the built-in theme last used in this browser, if it needs no
// file, else light or dark as the device.
(function () {
  var saved = '';
  try { saved = localStorage.getItem('pi-web-theme'); } catch {}
  var chosen = ['dark', 'light', 'nord', 'dracula'].find(function (name) { return name === saved; });
  var dark = matchMedia('(prefers-color-scheme: dark)');
  function apply() {
    document.documentElement.dataset.theme = chosen || (dark.matches ? 'dark' : 'light');
    document.querySelector('meta[name="theme-color"]').content =
      getComputedStyle(document.documentElement).getPropertyValue('--body-bg').trim();
  }
  apply();
  dark.addEventListener('change', apply);
})();
