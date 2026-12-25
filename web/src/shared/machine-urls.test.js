import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'svelte/compiler';

// On /m/<id>/ pages a plain "/api/…" URL silently reads or writes the hub
// instead of the machine on screen. This finds every URL in the live app that
// skips apiUrl()/pageUrl(), and every hub-owned URL that wrongly uses them.
// See docs/architecture/machines.md.

const srcRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Everything else under /api/ belongs to the machine, so a new endpoint is
// checked without being listed anywhere.
const HUB_OWNED =
  /^\/(api\/(machines|themes|sounds|push|version|check-update|update|restart)|themes|sounds)(?=[/?]|$)/;
// Split by key in settings-store.js, which has its own tests.
const SPLIT_BY_KEY = /^\/api\/settings(?=[/?]|$)/;
const MACHINE_DATA = /^\/(api\/|(events|share)(?=\?|$))/;
const PAGE = /^\/(session|settings|schedules)(?=\?|$)/;
const HOME = /^\/(?=\?|$)/;

const URL_FUNCTIONS = new Set(['apiUrl', 'pageUrl']);
const NAVIGATORS = new Set(['navigate', 'handleNavClick', 'pushState', 'replaceState', 'assign']);
const COMPARISONS = new Set(['===', '!==', '==', '!=']);
const FUNCTIONS = new Set(['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression']);

function kindOf(url) {
  if (SPLIT_BY_KEY.test(url)) return null;
  if (HUB_OWNED.test(url)) return 'hub';
  if (MACHINE_DATA.test(url)) return 'machine';
  if (PAGE.test(url)) return 'page';
  // "/" is also a separator, so it only counts where it is used as a link.
  if (HOME.test(url)) return 'home';
  return null;
}

function parseSource(file, source) {
  const root = parse(file.endsWith('.svelte') ? source : `<script>${source}</script>`, {
    modern: true,
  });
  const nodes = [];
  const parents = new Map();
  const visit = (node, parent) => {
    if (parents.has(node)) return;
    parents.set(node, parent);
    nodes.push(node);
    for (const [key, value] of Object.entries(node)) {
      if (key === 'metadata' || key === 'loc') continue;
      for (const child of Array.isArray(value) ? value : [value]) {
        if (child && typeof child.type === 'string') visit(child, node);
      }
    }
  };
  visit(root, null);
  return { nodes, parents };
}

const calleeName = (call) => call.callee.property?.name || call.callee.name || '';

function importsOf(file, nodes) {
  const imports = new Map();
  for (const node of nodes) {
    if (node.type !== 'ImportDeclaration' || !node.source.value.startsWith('.')) continue;
    for (const spec of node.specifiers) {
      imports.set(spec.local.name, {
        file: path.posix.join(path.posix.dirname(file), node.source.value),
        name: spec.imported?.name,
      });
    }
  }
  return imports;
}

function functionsOf(nodes) {
  const functions = new Map();
  for (const node of nodes) {
    if (node.type === 'FunctionDeclaration') functions.set(node.id.name, node);
    if (node.type === 'VariableDeclarator' && FUNCTIONS.has(node.init?.type)) {
      functions.set(node.id.name, node.init);
    }
  }
  return functions;
}

/** `sources` is { 'shared/x.js': code }. Returns "file:line url (reason)" strings. */
function findProblems(sources) {
  const files = new Map();
  for (const [file, source] of Object.entries(sources)) {
    const { nodes, parents } = parseSource(file, source);
    files.set(file, {
      source,
      nodes,
      parents,
      imports: importsOf(file, nodes),
      functions: functionsOf(nodes),
    });
  }

  // Which argument positions of a function end up in apiUrl()/pageUrl().
  const wrappedParams = new Map();
  const wrapsArgument = (file, call, index) => {
    if (call.callee.type !== 'Identifier') return false;
    const { name } = call.callee;
    if (URL_FUNCTIONS.has(name)) return index === 0;
    const { functions, imports } = files.get(file);
    const imported = imports.get(name);
    const fn =
      functions.get(name) ||
      (imported && files.get(imported.file)?.functions.get(imported.name || name));
    return !!wrappedParams.get(fn)?.has(index);
  };

  // 'wrapped', 'plain', 'both' (a variable used in both ways) or 'ignored' (a
  // comparison or a lookup table).
  const useOf = (file, start) => {
    const { nodes, parents } = files.get(file);
    let node = start;
    for (let parent = parents.get(node); parent; node = parent, parent = parents.get(node)) {
      if (parent.type === 'CallExpression') {
        const index = parent.arguments.indexOf(node);
        if (index >= 0 && wrapsArgument(file, parent, index)) return 'wrapped';
        if (['startsWith', 'includes', 'endsWith'].includes(calleeName(parent))) return 'ignored';
        return 'plain';
      }
      if (parent.type === 'BinaryExpression' && COMPARISONS.has(parent.operator)) return 'ignored';
      if (parent.type === 'NewExpression' && parent.callee.name === 'Set') return 'ignored';
      if (parent.type === 'SwitchCase') return 'ignored';
      if (parent.type === 'VariableDeclarator' && parent.id.type === 'Identifier') {
        let scope = parents.get(parents.get(parent));
        if (scope.type === 'ExportNamedDeclaration' || scope.type === 'ConstTag') {
          scope = parents.get(scope);
        }
        const uses = nodes
          .filter(
            (other) =>
              other.type === 'Identifier' &&
              other.name === parent.id.name &&
              other !== parent.id &&
              isInside(parents, other, scope) &&
              isReference(parents.get(other), other),
          )
          .map((other) => useOf(file, other));
        if (!uses.some((use) => use === 'wrapped' || use === 'both')) return 'plain';
        return uses.includes('plain') || uses.includes('both') ? 'both' : 'wrapped';
      }
      if (FUNCTIONS.has(parent.type) || parent.type.endsWith('Statement')) return 'plain';
    }
    return 'plain';
  };

  for (let changed = true; changed; ) {
    changed = false;
    for (const [file, { nodes, functions, parents }] of files) {
      for (const fn of functions.values()) {
        fn.params.forEach((param, index) => {
          const name = param.left?.name || param.name;
          if (!name || wrappedParams.get(fn)?.has(index)) return;
          const wraps = nodes.some(
            (node) =>
              node.type === 'Identifier' &&
              node.name === name &&
              isInside(parents, node, fn.body) &&
              useOf(file, node) === 'wrapped',
          );
          if (!wraps) return;
          wrappedParams.set(fn, (wrappedParams.get(fn) || new Set()).add(index));
          changed = true;
        });
      }
    }
  }

  const problems = [];
  for (const [file, { source, nodes, parents }] of files) {
    const found = [];
    for (const node of nodes) {
      const url = urlText(node);
      const kind = url === null ? null : kindOf(url);
      if (!kind || (kind === 'home' && !isLink(parents, node))) continue;
      found.push({ node, url, kind, use: useOf(file, node) });
    }
    // app-events.js carries both hub events (themes) and the machine's.
    const servesBoth =
      file === 'shared/app-events.js' &&
      found.some(({ url, use }) => url.startsWith('/events') && ['wrapped', 'both'].includes(use));
    for (const { node, url, kind, use } of found) {
      const line = source.slice(0, node.start - (file.endsWith('.svelte') ? 0 : 8)).split('\n');
      const at = `${file}:${line.length} ${url}`;
      if (kind === 'hub' && ['wrapped', 'both'].includes(use))
        problems.push(`${at} (hub-owned, keep it plain)`);
      if (
        kind !== 'hub' &&
        ['plain', 'both'].includes(use) &&
        !(servesBoth && url.startsWith('/events'))
      ) {
        problems.push(`${at} (needs ${kind === 'machine' ? 'apiUrl' : 'pageUrl'})`);
      }
    }
  }
  return problems;
}

function isInside(parents, node, ancestor) {
  for (let at = node; at; at = parents.get(at)) if (at === ancestor) return true;
  return false;
}

// `name` as a value: not a property (`x.name`), an object key or a parameter.
function isReference(parent, node) {
  if (parent.type === 'MemberExpression') return parent.object === node || parent.computed;
  if (parent.type === 'Property') return parent.value === node;
  return !FUNCTIONS.has(parent.type);
}

function urlText(node) {
  if (node.type === 'Literal' && typeof node.value === 'string') return node.value;
  if (node.type === 'TemplateLiteral') return node.quasis[0].value.cooked;
  // Markup: href="/settings"
  if (node.type === 'Text') return node.data;
  return null;
}

function isLink(parents, node) {
  for (let at = node, parent = parents.get(at); parent; at = parent, parent = parents.get(at)) {
    if (parent.type === 'Attribute') return parent.name === 'href';
    if (parent.type === 'Property') return parent.key.name === 'href';
    if (parent.type === 'AssignmentExpression') return parent.left.property?.name === 'href';
    if (parent.type === 'CallExpression') {
      return NAVIGATORS.has(calleeName(parent)) || URL_FUNCTIONS.has(calleeName(parent));
    }
    if (!['ConditionalExpression', 'LogicalExpression', 'ExpressionTag'].includes(parent.type)) {
      return false;
    }
  }
  return false;
}

function appSources(dir = srcRoot) {
  return Object.assign(
    {},
    ...fs.readdirSync(dir, { withFileTypes: true }).map((entry) => {
      const full = path.join(dir, entry.name);
      const file = path.relative(srcRoot, full).split(path.sep).join('/');
      // Translated strings cannot call pageUrl(); the click handler in
      // navigation.js keeps their links on the current machine.
      if (file === 'shared/locales') return {};
      if (entry.isDirectory()) return appSources(full);
      if (!/\.(js|svelte)$/.test(file) || /\.test(-helpers)?\.js$/.test(file)) return {};
      if (file === 'shared/machine.js') return {};
      return { [file]: fs.readFileSync(full, 'utf8') };
    }),
  );
}

describe('the URL check', () => {
  it.each([
    ['a plain API call', `fetch('/api/chat');`],
    ['a template', 'fetch(`/api/session?id=${id}`);'],
    ['a concatenation', `new EventSource('/events?id=' + id);`],
    ['an endpoint nobody listed', `getJSON('/api/brand-new');`],
    ['a constant', `const ENDPOINT = '/api/mcp-servers';\ngetJSON(ENDPOINT);`],
    ['a variable', `function f() { const url = a ? '/api/models' : b; return fetch(url); }`],
    ['a variable wrapped only once', `const u = '/events?id=a'; open(u); open(apiUrl(u));`],
    ['a helper that does not wrap', `const g = (p) => fetch(p); g('/api/chat');`],
    ['a page', `navigate('/session?id=' + id);`],
    ['home', `navigate('/');`],
    ['a link object', `const items = [{ href: '/schedules' }];`],
  ])('reports %s', (_, code) => {
    expect(findProblems({ 'a.js': code })).toHaveLength(1);
  });

  it.each([
    ['a wrapped call', `fetch(apiUrl('/api/chat'));`],
    ['a wrapped concatenation', `fetch(apiUrl('/api/session?id=' + id));`],
    ['wrapping around a template', 'navigate(pageUrl(`/session?id=${id}`));'],
    ['a constant wrapped at each use', `const E = '/api/x'; getJSON(apiUrl(E));`],
    ['a helper', `function u(p, id) { return apiUrl(p) + id; }\nfetch(u('/api/chat', 1));`],
    [
      'a helper calling a helper',
      `function go(u) { push(pageUrl(u)); }\nfunction click(e, u) { go(u); }\nclick(e, '/');`,
    ],
    ['route checks', `if (path === '/session') x(); const R = new Set(['/', '/settings']);`],
    ['hub-owned URLs', `fetch('/api/themes'); fetch('/api/push/vapid'); fetch('/api/machines');`],
    ['settings', `fetch('/api/settings');`],
    ['a separator', `x.split('/');`],
  ])('accepts %s', (_, code) => {
    expect(findProblems({ 'a.js': code })).toEqual([]);
  });

  it('follows a helper into the file it is imported from', () => {
    const use = `import { go } from '../shared/nav.js';\ngo('/settings');`;
    const wraps = 'export function go(url) { push(pageUrl(url)); }';
    const plain = 'export function go(url) { push(url); }';
    expect(findProblems({ 'b/use.js': use, 'shared/nav.js': wraps })).toEqual([]);
    expect(findProblems({ 'b/use.js': use, 'shared/nav.js': plain })).toHaveLength(1);
  });

  it('reads component markup', () => {
    expect(findProblems({ 'A.svelte': '<p>Hi</p>\n<a href="/settings">x</a>' })).toEqual([
      'A.svelte:2 /settings (needs pageUrl)',
    ]);
    expect(findProblems({ 'A.svelte': `<a href={pageUrl('/')}>x</a>` })).toEqual([]);
    const row = (url) => `{#each l as s (s)}{@const href = ${url}}<a {href}>x</a>{/each}`;
    expect(findProblems({ 'A.svelte': row(`'/session?id=' + s`) })).toHaveLength(1);
    expect(findProblems({ 'A.svelte': row(`pageUrl('/session?id=' + s)`) })).toEqual([]);
  });

  it('reports hub-owned URLs sent to the machine', () => {
    expect(findProblems({ 'a.js': `fetch(apiUrl('/api/themes'));` })).toEqual([
      'a.js:1 /api/themes (hub-owned, keep it plain)',
    ]);
  });

  it('lets app-events.js use both event streams, but not only the hub one', () => {
    const plain = `open('/events?id=a');`;
    expect(findProblems({ 'shared/app-events.js': plain })).toHaveLength(1);
    const both = `${plain}\nopen(apiUrl('/events?id=a'));`;
    expect(findProblems({ 'shared/app-events.js': both })).toEqual([]);
    const shared = `const url = '/events?id=a';\nopen(url);\nopen(apiUrl(url));`;
    expect(findProblems({ 'shared/app-events.js': shared })).toEqual([]);
  });
});

it('every URL in the live app names the right machine', () => {
  expect(findProblems(appSources())).toEqual([]);
  // Parsing every source file is slow on a busy computer.
}, 30_000);
