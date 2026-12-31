// Which files the chat shows, and how text names them. The server has the same list in
// internal/files/shown.go.
const EXTENSIONS = {
  image: 'png jpg jpeg gif webp avif bmp ico',
  svg: 'svg',
  video: 'mp4 m4v mov webm ogv',
  audio: 'mp3 m4a aac wav flac ogg oga opus',
  html: 'html htm',
  markdown: 'md markdown',
};

const KINDS = new Map(
  Object.entries(EXTENSIONS).flatMap(([kind, names]) => names.split(' ').map((ext) => [ext, kind])),
);
const ANY_EXTENSION = [...KINDS.keys()].join('|');
const HAS_FILE = new RegExp(`\\.(?:${ANY_EXTENSION})(?![\\w-])`, 'i');
const NOT_IN_NAMES = '\\s"\'`()\\[\\]<>:*?|,;=$&{}、。，；：（）「」';
const FILE_IN_TEXT = new RegExp(
  `(?:^|[${NOT_IN_NAMES}])@?((?:[a-z]:[\\\\/])?[^${NOT_IN_NAMES}@][^${NOT_IN_NAMES}]*\\.(?:${ANY_EXTENSION}))(?=$|[${NOT_IN_NAMES}!]|\\.(?:\\s|$))`,
  'gi',
);

export const nameHasFile = (text) => HAS_FILE.test(text);

export const baseName = (name) => name.split(/[\\/]/).pop() || name;

/** 'image', 'svg', 'video', 'audio', 'html', 'markdown', or '' for what is not shown. */
export function fileKind(name) {
  const base = baseName(name);
  const dot = base.lastIndexOf('.');
  return (dot > 0 && KINDS.get(base.slice(dot + 1).toLowerCase())) || '';
}

/** The names of files in plain text, such as the output of a command. */
export function filesInText(text) {
  if (!nameHasFile(text)) return [];
  return [...new Set([...text.matchAll(FILE_IN_TEXT)].map((match) => match[1]))].filter(
    (name) => !name.startsWith('//') && !name.startsWith('\\\\'),
  );
}

/** The file a Markdown link or picture leads to, or '' for a web address. */
export function fileOfAddress(href) {
  let address = String(href || '').trim();
  if (/^file:\/\/\//i.test(address)) {
    address = address.slice(7).replace(/^\/(?=[a-z]:)/i, '');
  } else if (/^[a-z][a-z0-9+.-]+:/i.test(address) || /^[\\/]{2}/.test(address)) {
    return '';
  }
  address = address.replace(/[?#].*$/s, '');
  try {
    return decodeURIComponent(address);
  } catch {
    return address;
  }
}

export const isAbsolute = (name) => /^(?:[\\/~]|[a-z]:[\\/])/i.test(name);

/** Where a file can be: in one of the folders, or in the session's (the last). */
export function candidates(name, folders = []) {
  if (isAbsolute(name)) return [name];
  return [...folders.map((folder) => `${folder.replace(/[\\/]+$/, '')}/${name}`), name];
}

/** `name` as seen from `folder`, without . and .. in it. */
export function absolutePath(name, folder) {
  const full = (isAbsolute(name) ? name : `${folder}/${name}`).replaceAll('\\', '/');
  const parts = [];
  for (const part of full.split('/')) {
    if (part === '..') parts.pop();
    else if (part && part !== '.') parts.push(part);
  }
  return (full.startsWith('/') ? '/' : '') + parts.join('/');
}

export const folderOf = (path) => path.replace(/[\\/][^\\/]*$/, '') || '/';

const CHANGE_FOLDER = /(?:^|[;&|(\n])\s*cd\s+(?:"([^"$`]+)"|'([^']+)'|([^\s;&|()$`"']+))/g;

/** The folders a command goes to, the last one first. */
export function foldersOf(command) {
  const folders = [...String(command || '').matchAll(CHANGE_FOLDER)].map(
    (match) => match[1] || match[2] || match[3],
  );
  return [...new Set(folders.filter((folder) => folder !== '-' && folder !== '.').reverse())];
}

/** Whether two names can mean one file: /tmp/a/b.png, ./b.png and a/b.png. */
export function isSameFile(a, b) {
  const [x, y] = [a, b].map((name) => name.replaceAll('\\', '/').replace(/^\.\//, ''));
  return x === y || x.endsWith(`/${y}`) || y.endsWith(`/${x}`);
}
