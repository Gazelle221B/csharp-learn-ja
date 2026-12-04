import { mountViz, vizLoaders } from '../src/viz';
import './style.css';

const sample = {
  code: [
    'int total = 0;',
    'for (int i = 1; i <= 3; i++)',
    '{',
    '    total += i;',
    '}',
    'Console.WriteLine(total);',
  ].join('\n'),
  steps: [
    { line: 1, vars: { total: 0 }, note: '合計を入れる total を 0 にします。' },
    { line: 2, vars: { total: 0, i: 1 }, note: 'i を 1 にして、3 以下なのでループ本体へ進みます。' },
    { line: 4, vars: { total: 1, i: 1 }, note: '1 を足すと total は 1 になります。' },
    { line: 2, vars: { total: 1, i: 2 }, note: 'i++ で i が 2 になりました。まだ 3 以下です。' },
    { line: 4, vars: { total: 3, i: 2 }, note: '2 を足すと total は 3 になります。' },
    { line: 2, vars: { total: 3, i: 3 }, note: 'i が 3 になりました。条件の i <= 3 はまだ成立します。' },
    { line: 4, vars: { total: 6, i: 3 }, note: '3 を足すと total は 6 になります。' },
    { line: 2, vars: { total: 6, i: 4 }, note: 'i が 4 になると条件が成立しないので、ループを抜けます。' },
    { line: 6, vars: { total: 6 }, out: '6\n', note: '確定した合計 6 を出力します。' },
  ],
};

const list = document.querySelector<HTMLElement>('#viz-list')!;
const links = list.querySelector('ul')!;
const detail = document.querySelector<HTMLElement>('#viz-detail')!;
const frame = document.querySelector<HTMLElement>('#viz-frame')!;
const themeButtons = document.querySelectorAll<HTMLButtonElement>('[data-theme-value]');
const widthButtons = document.querySelectorAll<HTMLButtonElement>('[data-width]');

for (const id of vizLoaders.keys()) {
  const item = document.createElement('li');
  const link = document.createElement('a');
  link.href = `#${id}`;
  link.dataset.vizId = id;
  link.textContent = id;
  item.append(link);
  links.append(item);
}

function selectTheme(theme: string) {
  document.documentElement.dataset.theme = theme;
  themeButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.themeValue === theme)));
}

function selectWidth(width: string) {
  frame.style.setProperty('--frame-width', `${width}px`);
  widthButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.width === width)));
}

themeButtons.forEach((button) => button.addEventListener('click', () => selectTheme(button.dataset.themeValue!)));
widthButtons.forEach((button) => button.addEventListener('click', () => selectWidth(button.dataset.width!)));
selectTheme(matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
selectWidth('1200');

let active: AbortController | undefined;
async function show() {
  active?.abort();
  const id = location.hash.slice(1);
  list.hidden = Boolean(id);
  detail.hidden = !id;
  frame.replaceChildren();
  if (!id) {
    frame.removeAttribute('aria-busy');
    document.title = 'C# / Unity ラーニング 図解プレビュー';
    return;
  }

  document.title = `${id} | C# / Unity ラーニング 図解プレビュー`;
  const run = new AbortController();
  active = run;
  frame.setAttribute('aria-busy', 'true');
  frame.textContent = '図を読み込み中…';
  try {
    await mountViz(frame, id, id === 'code-trace' ? sample : {}, run.signal);
  } catch (error) {
    if (!run.signal.aborted) {
      frame.textContent = '図を読み込めませんでした';
      console.error(error);
    }
  } finally {
    if (!run.signal.aborted) frame.removeAttribute('aria-busy');
  }
}

window.addEventListener('hashchange', () => void show());
void show();
