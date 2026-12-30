// xterm.js draws with colors it is given, so they are read from the theme's CSS
// variables, also those of the user's own themes.

function luminance([r, g, b]) {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

export function terminalAppearance({ documentImpl = document, windowImpl = window } = {}) {
  const probe = documentImpl.createElement('span');
  probe.hidden = true;
  documentImpl.body.appendChild(probe);
  const canvas = documentImpl.createElement('canvas');
  canvas.width = canvas.height = 1;
  const context = canvas.getContext('2d', { willReadFrequently: true });

  // A variable may hold any CSS color, also color-mix(). The canvas turns it into RGB.
  const rgb = (name) => {
    probe.style.color = `var(${name})`;
    context.fillStyle = windowImpl.getComputedStyle(probe).color;
    context.fillRect(0, 0, 1, 1);
    return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
  };
  const color = (name) =>
    `#${rgb(name)
      .map((part) => part.toString(16).padStart(2, '0'))
      .join('')}`;

  const isLight = luminance(rgb('--body-bg')) > 128;
  const red = color('--red');
  const green = color('--green');
  const yellow = color('--mdHeading');
  const blue = color('--mdLink');
  const magenta = color('--customMessageLabel');
  const cyan = color('--accent-color');
  const theme = {
    background: color('--sheet-bg'),
    foreground: color('--text'),
    cursor: color('--accent'),
    cursorAccent: color('--sheet-bg'),
    selectionBackground: color('--selectedBg'),
    black: color(isLight ? '--text' : '--dim'),
    white: color(isLight ? '--dim' : '--text-soft'),
    brightBlack: color('--muted'),
    brightWhite: color(isLight ? '--dim-2' : '--text'),
    ...{ red, green, yellow, blue, magenta, cyan },
    brightRed: red,
    brightGreen: green,
    brightYellow: yellow,
    brightBlue: blue,
    brightMagenta: magenta,
    brightCyan: cyan,
  };
  probe.remove();

  const root = windowImpl.getComputedStyle(documentImpl.documentElement);
  return {
    theme,
    fontFamily: root.getPropertyValue('--font-code').trim() || 'monospace',
    fontSize: parseFloat(root.getPropertyValue('--font-content-size')) || 13,
  };
}
