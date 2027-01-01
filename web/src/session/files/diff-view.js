// What a draft changes, for the Changes tab; loaded only when that tab opens.
import { Compartment, EditorState } from '@codemirror/state';
import { EditorView, lineNumbers } from '@codemirror/view';
import { syntaxHighlighting } from '@codemirror/language';
import { unifiedMergeView } from '@codemirror/merge';
import { colours, loadLanguage, look, phrases } from './code-view.js';

/** Both versions in one column, what was taken out and what was put in. */
export function createDiffView(parent, { before, after, path, label, wrap }) {
  const language = new Compartment();
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc: after,
      extensions: [
        phrases(),
        lineNumbers(),
        syntaxHighlighting(colours, { fallback: true }),
        look,
        wrap ? EditorView.lineWrapping : [],
        language.of([]),
        EditorState.readOnly.of(true),
        EditorView.editable.of(false),
        EditorView.contentAttributes.of({ 'aria-label': label, tabindex: '0' }),
        unifiedMergeView({
          original: before,
          mergeControls: false,
          highlightChanges: true,
          collapseUnchanged: { margin: 3, minSize: 6 },
        }),
      ],
    }),
  });
  loadLanguage(view, language, path);
  return { view, destroy: () => view.destroy() };
}
