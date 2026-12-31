// The language of the sign-in page: the built-in one last used in this browser,
// else one of the browser's. A custom language is never used here: its texts could
// say anything. Texts go in with textContent only.
var texts = JSON.parse(document.getElementById('texts').textContent) || {};

function pickLanguage() {
  var wanted = [];
  try {
    wanted.push(localStorage.getItem('pi-web:v1:locale'));
  } catch {}
  wanted = wanted.concat(navigator.languages || []);
  for (var i = 0; i < wanted.length; i++) {
    var code = String(wanted[i] || '').split('-')[0].toLowerCase();
    if (Object.hasOwn(texts, code)) return code;
  }
  return 'en';
}

var language = pickLanguage();

/** The text of a key, or '' when there is none in this language nor in English. */
function textOf(key) {
  for (var code of [language, 'en']) {
    if (Object.hasOwn(texts, code) && Object.hasOwn(texts[code], key)) return texts[code][key];
  }
  return '';
}

if (language !== 'en') {
  document.documentElement.lang = language;
  document.querySelectorAll('[data-t]').forEach(function (element) {
    var text = textOf(element.dataset.t);
    if (!text) return;
    var slot = element.querySelector('[data-slot]');
    if (!slot) {
      element.textContent = text;
      return;
    }
    var parts = text.split('{' + slot.dataset.slot + '}');
    if (parts.length === 2) element.replaceChildren(parts[0], slot, parts[1]);
  });
}
