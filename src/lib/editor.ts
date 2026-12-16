import { history, historyKeymap, defaultKeymap } from '@codemirror/commands';
import { StreamLanguage, syntaxHighlighting } from '@codemirror/language';
import { csharp } from '@codemirror/legacy-modes/mode/clike';
import { EditorState } from '@codemirror/state';
import { EditorView, keymap, lineNumbers } from '@codemirror/view';
import { classHighlighter } from '@lezer/highlight';

// CodeMirror injects unlayered styles, so colors in site.css (a cascade layer) lose to its defaults.
const siteTheme = EditorView.theme({
  '.cm-content': { caretColor: 'var(--sl-color-white)' },
  '.cm-gutters': {
    backgroundColor: 'var(--learn-surface)',
    color: 'var(--learn-muted)',
    borderColor: 'var(--learn-border)',
  },
  '&.cm-focused': { outline: '2px solid var(--sl-color-accent)', outlineOffset: '-2px' },
});

export function mountEditor(
  parent: HTMLElement,
  source: string,
  run: () => void,
  exit: () => void,
  onChange?: (code: string) => void,
) {
  const createState = (doc: string) => EditorState.create({
    doc,
    extensions: [
      siteTheme,
      lineNumbers(),
      // A wrapped display line is still one C# line for edits and diagnostics.
      EditorView.lineWrapping,
      history(),
      EditorState.tabSize.of(4),
      StreamLanguage.define(csharp),
      syntaxHighlighting(classHighlighter),
      EditorView.updateListener.of((update) => {
        if (update.docChanged) onChange?.(update.state.doc.toString());
      }),
      EditorView.contentAttributes.of({ 'aria-label': 'C# コード', spellcheck: 'false', autocapitalize: 'off' }),
      keymap.of([
        { key: 'Mod-Enter', run: () => { run(); return true; } },
        { key: 'Tab', run: ({ state, dispatch }) => {
          dispatch(state.update(state.replaceSelection('    '), { scrollIntoView: true, userEvent: 'input' }));
          return true;
        } },
        { key: 'Escape', run: () => { exit(); return true; } },
        ...defaultKeymap,
        ...historyKeymap,
      ]),
    ],
  });
  const view = new EditorView({ parent, state: createState(source) });
  return {
    // Keep undo within this draft. It must not reveal the previous example.
    replaceDocument: (code: string) => view.setState(createState(code)),
    getCode: () => view.state.doc.toString(),
    setCode: (code: string) => view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: code } }),
    focus: () => view.focus(),
  };
}
