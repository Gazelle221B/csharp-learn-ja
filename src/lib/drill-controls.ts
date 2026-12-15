import { optionsFor, promptFor, solutionFor, type DrillQuestion, type DrillStage } from '../data/drill/index.mjs';
import { answerMatches, sheetSize, variantCount, type Sheet } from './drill-model.mjs';
import { pageHref } from './page-href';
import { getRunner } from './runner';

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}

export function action(text: string, click: () => void, primary = false) {
  const node = el('button', text, primary ? 'learn-button learn-primary' : 'learn-button');
  node.type = 'button';
  node.addEventListener('click', click);
  return node;
}

export function actions(...items: HTMLElement[]) {
  const row = el('div', '', 'drill-actions');
  row.append(...items);
  return row;
}

export function learnMore(stage: DrillStage) {
  const reference = el('a', '詳しい説明を読む', 'drill-link');
  reference.href = pageHref(stage.page);
  return reference;
}

export function program(code: string) {
  const block = el('pre', '', 'drill-code');
  const source = el('code');
  const [before, after] = code.split('□');
  source.append(before);
  if (after !== undefined) source.append(el('mark', '□'), after);
  block.append(source);
  return block;
}

// Load the compiler only on an explicit request, after an example or an answer.
export function checkWithRunner(q: DrillQuestion) {
  const status = el('span');
  status.setAttribute('role', 'status');
  const button = action('C# で実行', async () => {
    button.disabled = true;
    status.textContent = '準備中です。初回は少し時間がかかります。';
    try {
      const runner = await getRunner();
      if (!runner) throw new Error();
      const result = await runner.run(solutionFor(q));
      if (!result.ok) throw new Error();
      status.textContent = `実行結果　${result.stdout.trimEnd()}`;
    } catch {
      status.textContent = '実行できませんでした。練習はこのまま続けられます。';
    } finally {
      button.disabled = false;
    }
  });
  button.dataset.drillRun = '';
  return actions(button, status);
}

export function strip(solved: number, help: number, length = sheetSize) {
  const dots = el('ol', '', 'drill-dots');
  dots.setAttribute('aria-label', '解き終えた問題');
  for (let i = 0; i < length; i++) {
    const aided = !!(help & (1 << i));
    const item = el('li', i < solved ? (aided ? '↻' : '✓') : String(i + 1));
    const state = i < solved ? (aided ? '見直して正解' : '自力で正解') : i === solved ? '今の問題' : 'これから';
    item.setAttribute('aria-label', `${i + 1}問目、${state}`);
    if (i === solved) item.setAttribute('aria-current', 'step');
    if (i < solved) item.className = aided ? 'drill-fixed' : 'drill-done';
    dots.append(item);
  }
  return dots;
}

interface Callbacks {
  helped?: boolean;
  assist?: () => boolean;
  correct: () => void;
  stop?: (wrong: boolean) => void;
}

/** Keep the same form on screen after a mistake. Ask the learner to enter the
 * correction themselves; viewing a worked answer never advances the sheet. */
export function question(q: DrillQuestion, { helped, assist, correct, stop }: Callbacks) {
  const form = el('form', '', 'drill-form');
  const title = el('h3', promptFor(q));
  title.id = 'drill-prompt';
  const code = program(q.code);
  code.id = 'drill-code';
  form.append(title, code);
  const status = el('div', '', 'drill-feedback');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-atomic', 'true');
  status.tabIndex = -1;
  status.id = 'drill-help';
  const warning = el('p', '', 'drill-warning');
  warning.setAttribute('role', 'alert');
  const input = el('input');
  input.type = 'text';
  input.name = 'answer';
  input.maxLength = 64;
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.autocapitalize = 'off';
  input.setAttribute('aria-describedby', 'drill-code');
  const options = optionsFor(q);
  if (options.length) {
    const group = el('fieldset', '', 'drill-choices');
    group.append(el('legend', '答えを1つ選ぶ', 'sr-only'));
    for (const choice of options) {
      const radio = el('input');
      radio.type = 'radio';
      radio.name = 'answer';
      radio.value = choice;
      const label = el('label');
      label.append(radio, el('code', choice));
      group.append(label);
    }
    form.append(group);
  } else {
    const label = el('label', q.out === undefined ? '表示される文字' : '□ に入る整数', 'drill-field');
    if (/^\d+$/.test(q.answer)) {
      input.inputMode = 'numeric';
      if (q.out === undefined) label.textContent = '表示される数';
    }
    label.append(input);
    form.append(label);
  }
  const grade = el('button', '答え合わせ', 'learn-button learn-primary');
  grade.type = 'submit';
  grade.dataset.drillGrade = '';
  const revise = action('答えと考え方を見る', () => {
    status.replaceChildren(el('strong', `答え　${q.answer}`), el('p', q.why));
    if (q.out !== undefined) status.append(program(solutionFor(q)));
    status.append(el('p', 'もう一度、自分で答えを入れてみましょう。'));
    revise.hidden = true;
    status.focus();
  });
  revise.hidden = true;
  const hint = action('ヒント', () => {
    if (assist?.()) {
      showHint(false);
      status.focus();
    }
  });
  function showHint(wrong: boolean) {
    status.replaceChildren(el('strong', wrong ? 'もう一度、ここを見てみましょう。' : 'ヒント'), el('p', q.hint));
    for (const answer of form.querySelectorAll('input')) {
      answer.setAttribute('aria-describedby', 'drill-code drill-help');
    }
    hint.hidden = true;
    revise.hidden = false;
  }
  if (helped) showHint(false);
  const row = actions(grade);
  if (assist) row.append(hint);
  if (stop) row.append(action('まだ分からない', () => stop(false)));
  form.append(row, warning, status, revise);
  form.addEventListener('input', () => { warning.textContent = ''; });
  let checkedOnce = false;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const reply = String(new FormData(form).get('answer') ?? '').trim();
    if (!reply) {
      warning.textContent = options.length ? '答えを1つ選んでください。' : '答えを入れてください。';
      (options.length ? form.querySelector('input') : input)?.focus();
      return;
    }
    warning.textContent = '';
    if (answerMatches(reply, q.answer)) {
      correct();
    } else if (stop) {
      if (checkedOnce) {
        stop(true);
        return;
      }
      checkedOnce = true;
      status.textContent = '表示される答えと違います。もう一度だけ試すか「まだ分からない」で見本に進めます。';
      if (options.length) {
        form.reset();
        form.querySelector('input')?.focus();
      } else input.select();
    } else if (assist?.()) {
      showHint(true);
      if (options.length) {
        form.reset();
        form.querySelector('input')?.focus();
      } else input.select();
    }
  });
  return form;
}

export function paper(stage: DrillStage, rec: Sheet, close: () => void) {
  const variant = el('select');
  for (let index = 1; index <= variantCount; index++) variant.add(new Option(`第${index}組`, String(index)));
  variant.selectedIndex = rec.sheets % variantCount;
  const choose = el('label', '印刷する組', 'drill-print-select');
  choose.append(variant);
  const wrapper = el('div', '', 'drill-paper');
  const show = el('input');
  show.type = 'checkbox';
  const toggle = el('label', '', 'print-toggle');
  toggle.append(show, '解答も付ける');
  const print = action('印刷する', () => window.print(), true);
  wrapper.append(actions(choose, toggle), actions(print, action('練習に戻る', close)),
    el('p', '紙で解いた分は記録に加わりません。', 'drill-note'));
  const pages = el('div', '', 'drill-sheets');
  const solutions = el('section', '', 'drill-print-key');
  show.addEventListener('change', () => { solutions.hidden = !show.checked; });
  const sample = stage.make(0);
  const guide = el('div', '', 'drill-paper-guide');
  guide.append(el('p', stage.intro), program(sample.code), el('p', '見本の表示　' + sample.answer));
  function updatePaper() {
    const start = variant.selectedIndex * sheetSize;
    const label = `段階${stage.id}　${stage.title}　／　第${variant.value}組`;
    pages.replaceChildren(el('h2', `毎日5問の C#　${label}`), el('p', '日付　　　月　　　日'), guide);
    solutions.hidden = !show.checked;
    solutions.replaceChildren(el('h2', `答えと考え方　${label}`));
    for (let i = 1; i <= sheetSize; i++) {
      const q = stage.make(start + i);
      const task = el('section', '', 'drill-paper-task');
      task.append(el('h3', `${i}. ${promptFor(q)}`), program(q.code));
      if (q.choices) task.append(el('p', '選択肢　' + optionsFor(q).join('　／　')));
      task.append(el('p', '答え　', 'drill-write-line'));
      pages.append(task);
      const key = el('section', '', 'drill-paper-task');
      key.append(el('h3', `${i}. ${q.answer}`), el('p', q.why));
      solutions.append(key);
    }
  }
  variant.addEventListener('change', updatePaper);
  updatePaper();
  wrapper.append(pages, solutions, actions(action('練習に戻る', close)));
  return wrapper;
}
