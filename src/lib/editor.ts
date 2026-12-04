import { history, historyKeymap, defaultKeymap } from '@codemirror/commands';
import { StreamLanguage, syntaxHighlighting } from '@codemirror/language';
import { csharp } from '@codemirror/legacy-modes/mode/clike';
import { EditorState } from '@codemirror/state';
import { EditorView, keymap, lineNumbers } from '@codemirror/view';
import { classHighlighter } from '@lezer/highlight';

export function mountEditor(
  parent: HTMLElement,
  source: string,
  run: () => void,
  exit: () => void,
  onChange?: (code: string) => void,
) {
  const view = new EditorView({
    parent,
    doc: source,
    extensions: [
      lineNumbers(),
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
  return {
    getCode: () => view.state.doc.toString(),
    setCode: (code: string) => view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: code } }),
    focus: () => view.focus(),
  };
}
