import { mountRewrite } from './rewrite';
import { marker } from './rewrite-model.mjs';
import {
  combineVariantRuns, gradeOutput, parseVariants, timedOutLabels, variantSource, type DiffLine,
} from './grading.mjs';
import { getProblemRunOptions, gradeProblemCase, parseProblemTests } from './problem-grading.mjs';
import {
  exerciseModeKey, notifyProgressChange, onProgressChange, onProgressReset, readExerciseModes, readProgress, saveProgress,
  type ExerciseMode,
} from './progress';
import { getRunner, mockEnabled, type RunResult } from './runner';
import { registerEditor, touchEditor, recordEditorResult } from './ai/editor-context';
import { attachErrorGuide } from './error-guide-view';
import { mountRetryNext } from './retry-client';
import { exerciseHash } from './retry-model.mjs';

function renderDiff(pre: HTMLElement, diff: DiffLine[]) {
  const lines = diff.map(({ kind, text }) => {
    const line = document.createElement('span');
    line.className = `diff-${kind}`;
    const marker = kind === 'removed' ? '−' : kind === 'added' ? '＋' : ' ';
    line.textContent = `${marker} ${text}\n`;
    return line;
  });
  pre.replaceChildren(...lines);
}

function diagnosticText({ line, column, severity, id, message }: RunResult['diagnostics'][number]) {
  return `${line} 行 ${column} 列・${severity === 'error' ? 'エラー' : '警告'} ${id} — ${message}`;
}

function renderTestResult(
  name: string,
  { passed, mismatches }: ReturnType<typeof gradeProblemCase>,
  output: RunResult,
) {
  const item = document.createElement('li');
  const label = `${passed ? '✓' : '✗'} ${name}`;
  if (passed) {
    item.textContent = label;
    return item;
  }

  const details = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = label;
  details.append(summary);
  if (!output.ok) {
    const error = document.createElement('pre');
    const diagnostics = output.diagnostics.map(diagnosticText).join('\n');
    error.textContent = [diagnostics, output.stderr].filter(Boolean).join('\n')
      || (output.timedOut ? '実行時間の上限に達しました。' : '実行に失敗しました。');
    details.append(error);
  }
  for (const { name, actual, diff } of mismatches) {
    const description = document.createElement('p');
    description.textContent = actual === null
      ? `${name}（ファイルが見つかりません）`
      : `${name}の差分（− 期待した行、＋ 実際の行）`;
    details.append(description);
    if (diff.length) {
      const pre = document.createElement('pre');
      renderDiff(pre, diff);
      details.append(pre);
    }
  }
  item.append(details);
  return item;
}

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
    const variantsTemplate = this.querySelector<HTMLTemplateElement>('[data-variants]');
    const variants = variantsTemplate ? parseVariants(variantsTemplate.content.textContent ?? '') : undefined;
    const id = this.dataset.exerciseId;
    const problemId = this.dataset.problemId;
    const problemComplete = this.querySelector<HTMLElement>('[data-problem-cleared]');
    const problemResults = this.querySelector<HTMLElement>('[data-problem-results]');
    const problemTests = this.querySelector<HTMLTemplateElement>('[data-problem-tests]');
    const codeKey = problemId ? `cslearn:problem-code:${problemId}` : undefined;
    let clearedWithoutStorage = false;
    let solutionSeen = false;
    let unsavedMode: ExerciseMode | undefined;
    let hintsShown = 0;
    let editor: ReturnType<typeof import('./editor')['mountEditor']> | undefined;
    let busy = false;
    let available = true;

    const getCode = () => editor?.getCode() ?? source.value;
    const precedingHeading = Array.from(document.querySelectorAll('h2,h3,h4'))
      .filter((heading) => !!(heading.compareDocumentPosition(this) & Node.DOCUMENT_POSITION_FOLLOWING)).at(-1)?.textContent;
    const editorHeading = this.closest('.learn-exercise')?.querySelector('.learn-panel-title')?.textContent
      ?? precedingHeading ?? document.querySelector('h1')?.textContent ?? '';
    registerEditor(this, getCode, `${editorHeading} / ${this.querySelector('.editor-header > span')?.textContent ?? ''}`);
    const rememberResult = (output: RunResult, assessment?: string) => {
      recordEditorResult(this, {
        ok: output.ok, stdout: output.stdout, stderr: output.stderr,
        diagnostics: output.diagnostics, timedOut: output.timedOut, assessment,
      });
    };
    const exitEditor = () => {
      const runButton = action('run');
      (runButton.hidden || runButton.disabled ? action('copy') : runButton).focus();
    };
    const announce = (text: string) => { status.textContent = text; };

    const saveCode = (code: string) => {
      if (!codeKey) return;
      try {
        if (code === source.defaultValue) localStorage.removeItem(codeKey);
        else localStorage.setItem(codeKey, code);
      } catch {
        // The editor remains usable with storage disabled.
      }
    };
    // The code as last put in the editor from storage (or the starter code). While the editor still
    // shows it, nobody has typed, so a draft written from outside (reading a file) may take its place.
    let loadedCode = source.defaultValue;
    if (codeKey) {
      try {
        source.value = localStorage.getItem(codeKey) ?? source.defaultValue;
      } catch {
        // Keep the starter code with storage disabled.
      }
      loadedCode = source.value;
      source.addEventListener('input', () => saveCode(source.value));
    }
    // An import writes a draft only where this device has none, so it can differ from an edited editor
    // only when the import ran while this page was open. Then the editor keeps what was typed.
    // The editor keeps line ends as \n, so a draft read from a file with \r\n is compared without them.
    const sameCode = (a: string, b: string) => a.replace(/\r\n?/g, '\n') === b.replace(/\r\n?/g, '\n');
    const showStoredDraft = () => {
      if (!codeKey || rewrite?.active || !sameCode(getCode(), loadedCode)) return;
      let stored: string | null;
      try {
        stored = localStorage.getItem(codeKey);
      } catch {
        return;
      }
      const code = stored ?? source.defaultValue;
      if (sameCode(code, loadedCode)) return;
      loadedCode = code;
      source.value = code;
      editor?.replaceDocument(code);
    };

    const retryBox = this.querySelector<HTMLElement>('[data-retry-next]');
    const retry = id && retryBox ? mountRetryNext(retryBox, id, () => action('grade')) : undefined;
    const bestMode = (stored: ExerciseMode | undefined) =>
      stored === 'alone' ? stored : unsavedMode ?? stored;
    const updateProgress = () => {
      const progress = readProgress();
      if (id && completed) {
        const mode = bestMode(readExerciseModes()[id]);
        if (mode === 'helped') retry?.helped();
        completed.hidden = !unsavedMode && progress.exercises[id] !== true;
        completed.textContent = mode === 'alone' ? '✓ 採点済み（自分で書けた）'
          : mode === 'helped' ? '✓ 採点済み（見本を見て書けた）' : '✓ 採点済み';
      }
      if (problemId && problemComplete) {
        problemComplete.hidden = !clearedWithoutStorage && progress.problems[problemId] !== true;
      }
    };
    if (id || problemId) {
      updateProgress();
      onProgressChange(updateProgress);
    }
    if (codeKey) {
      onProgressChange(showStoredDraft);
      window.addEventListener('storage', (event) => { if (event.key === codeKey) showStoredDraft(); });
    }
    if (id) {
      onProgressReset(() => {
        unsavedMode = undefined;
        updateProgress();
      });
      // The link to try again can lead to an exercise on this same page whose answer is still open.
      window.addEventListener('hashchange', () => {
        if (location.hash === exerciseHash(id) && solutionSeen && !busy) {
          announce('解答を閉じて書き直すには、「リセット」を押します。');
        }
      });
    }
    this.querySelector<HTMLElement>('[data-mock-label]')!.hidden = !mockEnabled;

    let previousInput = '';
    const rewrite = mountRewrite(this, source.defaultValue, getCode, (code) => {
      if (!stdin.readOnly) previousInput = stdin.value;
      stdin.readOnly = !!rewrite?.active;
      stdin.value = rewrite?.active ? initialInput : previousInput;
      source.value = code;
      editor?.replaceDocument(code);
      result.hidden = true;
      updateActions();
    }, announce);
    const updateActions = () => {
      for (const button of actions) {
        button.hidden = !available || (button.dataset.action === 'rewrite' && !!rewrite?.active);
        button.disabled = busy
          || (button.dataset.action === 'hint' && hintsShown === hints.length)
          || (button.dataset.action === 'solution' && solution?.hidden === false);
      }
      this.querySelector<HTMLElement>('[data-stdin-panel]')!.hidden = !available || (!!rewrite?.active && !initialInput);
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
      const items = output.diagnostics.map((diagnostic) => {
        const item = document.createElement('li');
        item.textContent = diagnosticText(diagnostic);
        return item;
      });
      attachErrorGuide(items, result.querySelector<HTMLElement>('[data-errors]')!, output);
      diagnostics.querySelector('ul')!.replaceChildren(...items);
    };

    const diffGroup = result.querySelector<HTMLElement>('[data-diff]')!;
    const checkProblem = async (runner: NonNullable<Awaited<ReturnType<typeof getRunner>>>, code: string) => {
      if (!problemId || !problemResults || !problemTests) return;
      const tests = parseProblemTests(problemTests.content.textContent ?? '');
      const results = problemResults.querySelector('[data-test-results]')!;
      results.replaceChildren();
      problemResults.hidden = false;
      let passed = 0;
      let firstFailure: RunResult | undefined;
      for (const [index, test] of tests.entries()) {
        const progress = `チェック中（${index + 1} / ${tests.length}）`;
        announce(progress);
        const output = await runner.run(code, test.stdin ?? '', {
          ...getProblemRunOptions(test),
          onStatus: (message) => announce(`${progress} ${message}`),
        });
        const assessment = gradeProblemCase(test, output);
        results.append(renderTestResult(test.name, assessment, output));
        if (assessment.passed) passed++;
        else firstFailure ??= { ...output, ok: false };
        rememberResult(firstFailure ?? output, `${passed} / ${index + 1} 件合格（全 ${tests.length} 件）`);
      }
      if (passed === tests.length && !saveProgress('problems', problemId, true)) {
        clearedWithoutStorage = true;
        updateProgress();
        announce(`${passed} / ${tests.length} 件合格（進捗を保存できませんでした）`);
      } else {
        announce(`${passed} / ${tests.length} 件合格`);
      }
    };

    const run = async (mode: 'run' | 'grade' | 'check' | 'rewrite') => {
      if (busy || !available) return;
      touchEditor(this);
      busy = true;
      rewrite?.busy(true);
      updateActions();
      result.hidden = true;
      diffGroup.hidden = true;
      if (problemResults) problemResults.hidden = true;
      announce('実行の準備中…');

      try {
        const runner = await checkRunner();
        if (!runner) {
          announce('');
          return;
        }
        if (mode === 'rewrite' && rewrite) {
          let target = rewrite.expected;
          if (!target) {
            const model = await runner.run(source.defaultValue, initialInput, { onStatus: announce });
            if (!model.ok || !model.stdout.trim()) {
              announce('見本の出力を確認できませんでした。');
              return;
            }
            target = model.stdout;
          }
          rewrite.busy(false);
          rewrite.enter(target);
          return;
        }
        if (mode === 'check') {
          await checkProblem(runner, getCode());
          return;
        }
        const code = getCode();
        const input = mode === 'grade' || rewrite?.active ? initialInput : stdin.value;
        let output: RunResult;
        let lateLabels: string[] = [];
        if (variants) {
          // 同じコードを、先頭に #define を足した形などで続けて動かし、出力を見出し付きでつなぐ
          const results: RunResult[] = [];
          for (const [index, variant] of variants.entries()) {
            const progress = `${variant.label}（${index + 1} / ${variants.length}）`;
            announce(progress);
            results.push(await runner.run(variantSource(code, variant), input, {
              onStatus: (message) => announce(`${progress} ${message}`),
            }));
          }
          output = combineVariantRuns(variants, results);
          lateLabels = timedOutLabels(variants, results);
        } else {
          output = await runner.run(code, input, { onStatus: announce });
        }
        showRunResult(output);
        rememberResult(output);
        if (this.hasAttribute('data-intro')) {
          const button = action('run').getBoundingClientRect();
          if (button.top >= 0 && button.bottom <= window.innerHeight) {
            result.scrollIntoView({ block: 'nearest' });
          }
        }
        if (output.timedOut) {
          announce('✕ 実行時間の上限に達しました。' + (lateLabels.length ? `（${lateLabels.join('・')}）` : ''));
        } else if (!output.ok) {
          announce('✕ 実行に失敗しました。' + (rewrite?.active && code.includes(marker)
            ? `まだ「${marker}」が残っています。` : ''));
        } else if (rewrite?.active) {
          const assessment = gradeOutput(rewrite.expected, output.stdout);
          const marked = code.includes(marker);
          const message = marked ? '✕ 「' + marker + '」をすべて書き換えてください。'
            : assessment.correct ? rewrite.pass() : '✕ 見本と出力が違います。';
          announce(message);
          rememberResult(output, message);
          if (!assessment.correct) {
            diffGroup.hidden = false;
            renderDiff(diffGroup.querySelector('pre')!, assessment.diff);
          }
        } else if (mode === 'grade' && expected && id) {
          const assessment = gradeOutput(expected.content.textContent ?? '', output.stdout);
          rememberResult(output, assessment.correct ? '正解' : '不正解');
          if (assessment.correct) {
            const result = solutionSeen ? 'helped' : 'alone';
            const modes = readExerciseModes();
            const best = bestMode(modes[id]) === 'alone' ? 'alone' : result;
            unsavedMode = best;
            if (saveProgress('exercises', id, true)) {
              try {
                localStorage.setItem(exerciseModeKey, JSON.stringify({ ...modes, [id]: best }));
                unsavedMode = undefined;
                // The other exercises on this page also show how many are left.
                notifyProgressChange();
              } catch { /* Keep the best result for this page. */ }
            }
            updateProgress();
            // Unsaved, the record still counts this exercise, so its way on would disagree with the home page.
            if (result === 'alone' && !unsavedMode) retry?.alone();
            const message = result === 'helped' ? '✓ 正解（見本を見て書けた）' : '✓ 正解';
            announce(message + (unsavedMode ? '（進捗を保存できませんでした）' : ''));
          } else {
            announce('✕ 不正解');
            diffGroup.hidden = false;
            renderDiff(diffGroup.querySelector('pre')!, assessment.diff);
          }
        } else {
          announce(`✓ 実行完了（${Math.round(output.elapsedMs)} ms）`);
        }
      } catch (error) {
        announce(`✕ 実行に失敗しました。 ${error instanceof Error ? error.message : ''}`);
        recordEditorResult(this, { ok: false, stdout: '', stderr: error instanceof Error ? error.message : '実行に失敗しました。', diagnostics: [], timedOut: false });
      } finally {
        busy = false;
        rewrite?.busy(false);
        updateActions();
      }
    };

    this.addEventListener('click', async (event) => {
      const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-action]');
      if (!button || button.disabled) return;
      switch (button.dataset.action) {
        case 'run':
        case 'rewrite':
        case 'grade':
        case 'check':
          await run(button.dataset.action);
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
          if (rewrite?.active) {
            rewrite.retry();
            break;
          }
          solutionSeen = false;
          if (id) editor?.replaceDocument(source.defaultValue);
          else editor?.setCode(source.defaultValue);
          source.value = source.defaultValue;
          loadedCode = source.value;
          saveCode(source.value);
          stdin.value = initialInput;
          result.hidden = true;
          if (problemResults) problemResults.hidden = true;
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
          if (solution && (problemComplete?.hidden === false || window.confirm('解答例を表示しますか？'))) {
            solution.hidden = false;
            solutionSeen = true;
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
        void run('run');
      } else if (event.key === 'Tab' && !event.shiftKey) {
        event.preventDefault();
        source.setRangeText('    ', source.selectionStart, source.selectionEnd, 'end');
        saveCode(source.value);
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
        editor = mountEditor(editorHost, source.value, () => { void run('run'); }, exitEditor, codeKey ? saveCode : undefined);
        source.hidden = true;
        if (focused) editor.focus();
      } catch {
        editorHost.hidden = true;
      }
    };
    source.addEventListener('focus', () => { void loadEditor(); }, { once: true });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        // Restoring a reading position can queue both exit and entry in one frame.
        if (!entries.at(-1)?.isIntersecting) return;
        observer.disconnect();
        void loadEditor();
      }, { rootMargin: '0px 0px 160px' });
      // Preload the next text area, but don't resize an offscreen editor above
      // an anchor jump (e.g. when tapping the first choice in today's review).
      observer.observe(source);
    } else {
      void loadEditor();
    }
  }
}

customElements.define('learn-code', CodePlayground);
