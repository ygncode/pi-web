// CodeMirror for the Files tab: line numbers, wrap, indent and syntax colours.
// Loaded with import() once Files is shown, so that no other page pays for it.
// Only the lines on screen are drawn, which keeps a 1 MiB file quick to open
// and to type in; a textarea lays out all of it on each change.
import { Compartment, EditorState } from '@codemirror/state';
import {
  EditorView,
  drawSelection,
  highlightActiveLine,
  highlightActiveLineGutter,
  highlightSpecialChars,
  keymap,
  lineNumbers,
} from '@codemirror/view';
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentLess,
  indentMore,
  insertTab,
  toggleTabFocusMode,
} from '@codemirror/commands';
import {
  HighlightStyle,
  LanguageDescription,
  bracketMatching,
  indentUnit,
  syntaxHighlighting,
} from '@codemirror/language';
import { highlightSelectionMatches, search, searchKeymap } from '@codemirror/search';
import { languages } from '@codemirror/language-data';
import { tags } from '@lezer/highlight';
import { t } from '../../shared/i18n.js';

// CodeMirror's own words, in the user's language. Its "$" is our {count}/{line}.
const PHRASES = {
  Find: 'codeEditor.find',
  Replace: 'codeEditor.replace',
  next: 'codeEditor.next',
  previous: 'codeEditor.previous',
  all: 'codeEditor.all',
  'match case': 'codeEditor.matchCase',
  regexp: 'codeEditor.regexp',
  'by word': 'codeEditor.byWord',
  replace: 'codeEditor.replaceOne',
  'replace all': 'codeEditor.replaceAll',
  close: 'codeEditor.close',
  'Go to line': 'codeEditor.goToLine',
  go: 'codeEditor.go',
  'current match': 'codeEditor.currentMatch',
  'on line': 'codeEditor.onLine',
  'replaced $ matches': ['codeEditor.replacedMatches', 'count'],
  'replaced match on line $': ['codeEditor.replacedMatchOnLine', 'line'],
  '$ unchanged lines': ['codeEditor.unchangedLines', 'count'],
  '$ more lines': ['codeEditor.moreLines', 'count'],
  'Control character': 'codeEditor.controlCharacter',
  'Selection deleted': 'codeEditor.selectionDeleted',
  'folded code': 'codeEditor.foldedCode',
  unfold: 'codeEditor.unfold',
  to: 'codeEditor.to',
};

/** EditorState.phrases for the language shown now. */
export function phrases() {
  return EditorState.phrases.of(
    Object.fromEntries(
      Object.entries(PHRASES).map(([english, key]) => {
        if (typeof key === 'string') return [english, t(key)];
        const [name, param] = key;
        return [english, t(name, { [param]: '$' })];
      }),
    ),
  );
}

// The colours of the theme, so that every theme has them without more CSS.
export const colours = HighlightStyle.define([
  { tag: [tags.comment, tags.quote], color: 'var(--syntaxComment)' },
  {
    tag: [tags.keyword, tags.modifier, tags.controlKeyword, tags.operatorKeyword, tags.meta],
    color: 'var(--syntaxKeyword)',
  },
  { tag: [tags.number, tags.bool, tags.null, tags.atom], color: 'var(--syntaxNumber)' },
  {
    tag: [tags.string, tags.special(tags.string), tags.regexp, tags.url],
    color: 'var(--syntaxString)',
  },
  {
    tag: [tags.function(tags.variableName), tags.function(tags.propertyName), tags.heading],
    color: 'var(--syntaxFunction)',
  },
  {
    tag: [tags.typeName, tags.className, tags.namespace, tags.standard(tags.variableName)],
    color: 'var(--syntaxType)',
  },
  {
    tag: [
      tags.propertyName,
      tags.attributeName,
      tags.labelName,
      tags.definition(tags.variableName),
    ],
    color: 'var(--syntaxVariable)',
  },
  { tag: [tags.operator, tags.punctuation, tags.bracket], color: 'var(--syntaxPunctuation)' },
  { tag: tags.heading, fontWeight: '600' },
  { tag: tags.strong, fontWeight: '600' },
  { tag: tags.emphasis, fontStyle: 'italic' },
  { tag: tags.link, textDecoration: 'underline' },
  { tag: tags.invalid, color: 'var(--danger)' },
]);

// Colours and sizes come from session.css (.code-view), so each theme has them.
export const look = EditorView.theme({
  '&': { height: '100%' },
  '.cm-scroller': { fontFamily: 'inherit', lineHeight: 'inherit' },
});

/**
 * @param {HTMLElement} parent
 * @param {{ text: string, path: string, label: string, editable?: boolean,
 *   wrap?: boolean, indent?: { tabs: boolean, size: number },
 *   onChange?: (view: EditorView) => void, onFocusModeKey?: () => void }} options
 */
export function createCodeView(parent, options) {
  const { text, path, label, editable = false, onChange } = options;
  const wrapping = new Compartment();
  const indenting = new Compartment();
  const language = new Compartment();
  const indentExtensions = ({ tabs, size }) => [
    EditorState.tabSize.of(size),
    indentUnit.of(tabs ? '\t' : ' '.repeat(size)),
  ];
  const extensions = [
    phrases(),
    lineNumbers(),
    highlightSpecialChars(),
    syntaxHighlighting(colours, { fallback: true }),
    bracketMatching(),
    highlightSelectionMatches(),
    search({ top: true }),
    look,
    wrapping.of(options.wrap ? EditorView.lineWrapping : []),
    indenting.of(indentExtensions(options.indent ?? { tabs: false, size: 4 })),
    language.of([]),
    EditorView.contentAttributes.of({
      'aria-label': label,
      spellcheck: 'false',
      autocapitalize: 'off',
      autocorrect: 'off',
    }),
    keymap.of(searchKeymap),
  ];
  if (editable) {
    extensions.push(
      history(),
      drawSelection(),
      highlightActiveLine(),
      highlightActiveLineGutter(),
      keymap.of([
        // GitHub's way out of the editor for keyboard users: Ctrl+Shift+M, or Esc then Tab.
        { key: 'Ctrl-Shift-m', run: toggleTabFocusMode },
        // A selection is indented; else Tab types what the indent setting says.
        {
          key: 'Tab',
          run: (view) =>
            view.state.selection.ranges.some((range) => !range.empty)
              ? indentMore(view)
              : view.state.facet(indentUnit) === '\t'
                ? insertTab(view)
                : view.dispatch(view.state.replaceSelection(view.state.facet(indentUnit))) || true,
          shift: indentLess,
        },
        ...historyKeymap,
        ...defaultKeymap,
      ]),
      EditorView.updateListener.of((update) => {
        if (update.docChanged) onChange?.(update.view);
      }),
    );
  } else {
    // Moving and selecting with the keys, Select all included: copying then gives
    // the whole file, not only the lines that are drawn.
    extensions.push(drawSelection(), keymap.of(defaultKeymap));
    extensions.push(EditorState.readOnly.of(true), EditorView.editable.of(false));
    // Read-only content can still get the focus, for scrolling and selecting with keys.
    extensions.push(EditorView.contentAttributes.of({ tabindex: '0' }));
  }

  const view = new EditorView({
    parent,
    state: EditorState.create({ doc: text, extensions }),
  });

  // The caret stays in sight when the box gets smaller: an on-screen keyboard,
  // a turned phone. CodeMirror scrolls to it only when typing.
  let height = 0;
  const resized = new (
    globalThis.ResizeObserver ??
    class {
      observe() {}
      disconnect() {}
    }
  )(() => {
    const now = view.scrollDOM.clientHeight;
    if (editable && now < height && view.hasFocus) {
      view.dispatch({ effects: EditorView.scrollIntoView(view.state.selection.main.head) });
    }
    height = now;
  });
  resized.observe(view.scrollDOM);

  loadLanguage(view, language, path);

  return {
    view,
    setWrap(wrap) {
      view.dispatch({ effects: wrapping.reconfigure(wrap ? EditorView.lineWrapping : []) });
    },
    setIndent(indent) {
      view.dispatch({ effects: indenting.reconfigure(indentExtensions(indent)) });
    },
    setText(next) {
      if (view.state.doc.toString() === next) return;
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: next } });
    },
    isFocusMode: () => view.inputState?.tabFocusMode === 0,
    destroy() {
      resized.disconnect();
      view.destroy();
    },
  };
}

// A parser reads a changed line again from its start, so each key in a very long line
// (minified code, one-line JSON) would cost a full parse. Such files show plain, as on GitHub.
const MAX_COLOURED_LINE = 10_000;

function hasVeryLongLine(doc) {
  if (doc.length <= MAX_COLOURED_LINE) return false;
  for (let iter = doc.iterLines(); !iter.next().done; )
    if (iter.value.length > MAX_COLOURED_LINE) return true;
  return false;
}

/** Colours for the file's language, when CodeMirror knows it; loaded on its own. */
export function loadLanguage(view, language, path) {
  if (hasVeryLongLine(view.state.doc)) return;
  LanguageDescription.matchFilename(languages, path.split('/').at(-1) ?? '')
    ?.load()
    .then(
      (support) =>
        view.dom.isConnected && view.dispatch({ effects: language.reconfigure(support) }),
      () => {},
    );
}
