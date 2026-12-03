import { gradeOutput } from './grading.mjs';
import { onProgressChange, readProgress, saveProgress } from './progress';
import { getRunner, mockEnabled, type RunResult } from './runner';

class CodePlayground extends HTMLElement {
  private initialized = false;

  connectedCallback() {
    queueMicrotask(() => {
      if (!this.isConnected || this.initialized) return;
      this.initialized = true;
      this.initialize();
    });
  }

  private initialize() {
    const source = this.querySelector<HTMLTextAreaElement>('[data-source]')!;
    const stdin = this.querySelector<HTMLTextAreaElement>('[data-stdin]')!;
    const initialInput = JSON.parse(stdin.dataset.initialInput!) as string;
    stdin.value = initialInput;
    const editorHost = this.querySelector<HTMLElement>('[data-editor]')!;
    const status = this.querySelector<HTMLElement>('[data-status]')!;
    const result = this.querySelector<HTMLElement>('[data-result]')!;
    const fallback = this.querySelector<HTMLElement>('[data-fallback]')!;
    const action = (name: string) => this.querySelector<HTMLButtonElement>(`[data-action="${name}"]`)!;
    const actions = this.querySelectorAll<HTMLButtonElement>('[data-active]');
    const hintList = this.querySelector<HTMLOListElement>('[data-hints]');
    const hints = hintList?.querySelectorAll('li') ?? [];
    const solution = this.querySelector<HTMLElement>('[data-solution]');
    const completed = this.querySelector<HTMLElement>('[data-exercise-complete]');
    const expected = this.querySelector<HTMLTemplateElement>('[data-expected]');
    const id = this.dataset.exerciseId;
    let hintsShown = 0;
    let editor: ReturnType<typeof import('./editor')['mountEditor']> | undefined;
    let busy = false;
    let available = true;

    const getCode = () => editor?.getCode() ?? source.value;
    const exitEditor = () => {
      const runButton = action('run');
      (runButton.hidden || runButton.disabled ? action('copy') : runButton).focus();
    };
    const announce = (text: string) => { status.textContent = text; };

    const updateProgress = () => {
      if (id && completed) completed.hidden = readProgress().exercises[id] !== true;
    };
    if (id) {
      updateProgress();
      onProgressChange(updateProgress);
    }
    this.querySelector<HTMLElement>('[data-mock-label]')!.hidden = !mockEnabled;

    const updateActions = () => {
      for (const button of actions) {
        button.hidden = !available;
        button.disabled = busy
          || (button.dataset.action === 'hint' && hintsShown === hints.length)
          || (button.dataset.action === 'solution' && solution?.hidden === false);
      }
      this.querySelector<HTMLElement>('[data-stdin-panel]')!.hidden = !available;
      fallback.hidden = available;
    };

    const checkRunner = async () => {
      const runner = await getRunner();
      available = !!runner;
      updateActions();
      return runner;
    };

    const showRunResult = (output: RunResult) => {
      result.hidden = false;
      const setOutput = (selector: string, text: string) => {
        const group = result.querySelector<HTMLElement>(selector)!;
        group.hidden = !text;
        group.querySelector('pre')!.textContent = text;
      };
      setOutput('[data-output]', output.stdout || (output.ok ? '（出力なし）' : ''));
      setOutput('[data-errors]', output.stderr);
      const diagnostics = result.querySelector<HTMLElement>('[data-diagnostics]')!;
      diagnostics.hidden = !output.diagnostics.length;
      const items = output.diagnostics.map(({ line, column, severity, id, message }) => {
        const item = document.createElement('li');
        item.textContent = `${line} 行 ${column} 列・${severity === 'error' ? 'エラー' : '警告'} ${id} — ${message}`;
        return item;
      });
      diagnostics.querySelector('ul')!.replaceChildren(...items);
    };

    const diffGroup = result.querySelector<HTMLElement>('[data-diff]')!;
    const run = async (grade: boolean) => {
      if (busy || !available) return;
      busy = true;
      updateActions();
      result.hidden = true;
      diffGroup.hidden = true;
      announce('C# 実行環境を読み込み中…');

      try {
        const runner = await checkRunner();
        if (!runner) {
          announce('');
          return;
        }
        const output = await runner.run(getCode(), grade ? initialInput : stdin.value, {
          onStatus: announce,
        });
        showRunResult(output);
        if (output.timedOut) {
          announce('✕ 実行時間の上限に達しました。');
        } else if (!output.ok) {
          announce('✕ 実行に失敗しました。');
        } else if (grade && expected && id) {
          const assessment = gradeOutput(expected.content.textContent ?? '', output.stdout);
          if (assessment.correct) {
            const saved = saveProgress('exercises', id, true);
            announce(saved ? '✓ 正解' : '✓ 正解（進捗を保存できませんでした）');
          } else {
            announce('✕ 不正解');
            diffGroup.hidden = false;
            const lines = assessment.diff.map(({ kind, text }) => {
              const line = document.createElement('span');
              line.className = `diff-${kind}`;
              const marker = kind === 'removed' ? '−' : kind === 'added' ? '＋' : ' ';
              line.textContent = `${marker} ${text}\n`;
              return line;
            });
            diffGroup.querySelector('pre')!.replaceChildren(...lines);
          }
        } else {
          announce(`✓ 実行完了（${Math.round(output.elapsedMs)} ms）`);
        }
      } catch (error) {
        announce(`✕ 実行に失敗しました。 ${error instanceof Error ? error.message : ''}`);
      } finally {
        busy = false;
        updateActions();
      }
    };

    this.addEventListener('click', async (event) => {
      const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-action]');
      if (!button || button.disabled) return;
      switch (button.dataset.action) {
        case 'run':
          await run(false);
          break;
        case 'grade':
          await run(true);
          break;
        case 'copy':
          try {
            await navigator.clipboard.writeText(getCode());
            announce('コードをコピーしました。');
          } catch {
            announce('コピーできませんでした。エディタでコードを選択してコピーしてください。');
          }
          break;
        case 'reset':
          if (editor) editor.setCode(source.defaultValue);
          source.value = source.defaultValue;
          stdin.value = initialInput;
          result.hidden = true;
          hintsShown = 0;
          if (hintList) hintList.hidden = true;
          for (const hint of hints) hint.hidden = true;
          if (solution) solution.hidden = true;
          announce('コードを元に戻しました。');
          updateActions();
          break;
        case 'hint': {
          const hint = hints[hintsShown];
          if (!hint || !hintList) break;
          hintList.hidden = false;
          hint.hidden = false;
          announce(`ヒントを表示しました（${++hintsShown} / ${hints.length}）。`);
          updateActions();
          break;
        }
        case 'solution':
          if (solution && window.confirm('解答例を表示しますか？')) {
            solution.hidden = false;
            announce('解答例を表示しました。');
            updateActions();
          }
          break;
      }
    });

    source.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        exitEditor();
      } else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        void run(false);
      } else if (event.key === 'Tab' && !event.shiftKey) {
        event.preventDefault();
        source.setRangeText('    ', source.selectionStart, source.selectionEnd, 'end');
      }
    });

    let editorRequested = false;
    const loadEditor = async () => {
      if (editorRequested) return;
      editorRequested = true;
      try {
        const { mountEditor } = await import('./editor');
        const focused = document.activeElement === source;
        editorHost.hidden = false;
        editor = mountEditor(editorHost, source.value, () => { void run(false); }, exitEditor);
        source.hidden = true;
        if (focused) editor.focus();
      } catch {
        editorHost.hidden = true;
      }
    };
    source.addEventListener('focus', () => { void loadEditor(); }, { once: true });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        void loadEditor();
        void checkRunner();
      }, { rootMargin: '160px' });
      observer.observe(this);
    } else {
      void loadEditor();
      void checkRunner();
    }
  }
}

customElements.define('learn-code', CodePlayground);
