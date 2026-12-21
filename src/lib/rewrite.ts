import { levels, marker, starter } from './rewrite-model.mjs';
import { onProgressChange, onProgressReset, rewriteKey } from './progress';

const alone = '自分で書けた';
const helped = '見本を見て書けた';

function results(): Record<string, string> {
  try {
    const data = JSON.parse(localStorage.getItem(rewriteKey) ?? '{}');
    if (data && typeof data === 'object' && !Array.isArray(data)) return data;
  } catch { /* Keep this attempt usable even when storage is blocked. */ }
  return {};
}

export function mountRewrite(
  root: HTMLElement, sample: string, getCode: () => string, replaceCode: (code: string) => void,
  announce: (text: string) => void,
) {
  const panel = root.querySelector<HTMLElement>('[data-rewrite]');
  if (!panel) return;
  const target = panel.querySelector<HTMLElement>('[data-target]')!;
  const choices = panel.querySelectorAll<HTMLButtonElement>('[data-level]');
  const original = panel.querySelector<HTMLElement>('[data-original]')!;
  const achievement = panel.querySelector<HTMLElement>('[data-achievement]')!;
  const peek = panel.querySelector<HTMLButtonElement>('[data-peek]')!;
  const back = panel.querySelector<HTMLButtonElement>('[data-back]')!;
  const next = root.querySelector<HTMLButtonElement>('[data-next-level]')!;
  const start = root.querySelector<HTMLButtonElement>('[data-action="rewrite"]')!;
  const reset = root.querySelector<HTMLButtonElement>('[data-action="reset"]')!;
  const drafts = new Map<number, string>();
  const seen = new Set<number>();
  const unsaved = new Map<string, string>();
  let level = 1;
  const key = () => panel.dataset.rewrite + '#' + level;
  const best = () => unsaved.get(key()) ?? results()[key()];
  const update = () => {
    const previous = best();
    achievement.textContent = previous === alone || previous === helped ? '記録　' + previous : '';
    achievement.hidden = !achievement.textContent;
  };
  onProgressReset(() => {
    unsaved.clear();
    update();
  });
  // Reading a file can add a result for the level on the screen.
  onProgressChange(update);

  const markSampleSeen = () => levels.forEach((_, i) => seen.add(i + 1));
  const showSample = (show: boolean) => {
    if (show) markSampleSeen();
    original.hidden = !show;
    peek.setAttribute('aria-expanded', String(show));
    peek.textContent = show ? '見本を隠す' : '見本を見る';
  };
  const change = (value: number) => {
    if (!panel.hidden) drafts.set(level, getCode());
    level = value;
    panel.hidden = false;
    next.hidden = true;
    showSample(false);
    choices.forEach((button, i) => button.setAttribute('aria-pressed', String(level === i + 1)));
    reset.textContent = '解き直す';
    reset.removeAttribute('aria-label');
    replaceCode(drafts.get(level) ?? starter(sample, level));
    update();
    announce(level === 3 ? '全部書いて「実行」を押します。' : marker + ' を書き換えて「実行」を押します。');
    choices[level - 1].focus();
  };
  choices.forEach((button, i) => button.addEventListener('click', () => change(i + 1)));
  next.addEventListener('click', () => change(level + 1));
  peek.addEventListener('click', () => showSample(original.hidden));
  back.addEventListener('click', () => {
    drafts.set(level, getCode());
    markSampleSeen();
    panel.hidden = true;
    next.hidden = true;
    reset.textContent = '元に戻す';
    reset.setAttribute('aria-label', reset.textContent);
    replaceCode(drafts.get(0) ?? sample);
    announce('見本に戻りました。');
    start.focus();
  });

  return {
    get active() { return !panel.hidden; },
    get expected() { return target.textContent ?? ''; },
    enter(output: string) {
      target.textContent = output;
      drafts.set(0, getCode());
      change(level);
    },
    retry() {
      seen.delete(level);
      drafts.delete(level);
      panel.hidden = true;
      change(level);
    },
    busy(value: boolean) {
      for (const button of [...choices, next, back, peek]) button.disabled = value;
      if (value) next.hidden = true;
    },
    pass() {
      const result = seen.has(level) ? helped : alone;
      const record = best() === alone ? alone : result;
      let message = '✓ 合格　' + result;
      try {
        localStorage.setItem(rewriteKey, JSON.stringify({ ...results(), [key()]: record }));
        unsaved.delete(key());
      } catch {
        unsaved.set(key(), record);
        message += '（進捗を保存できませんでした）';
      }
      update();
      if (level < 3) {
        next.textContent = '次は「' + levels[level] + '」に挑戦';
        next.hidden = false;
      }
      return message;
    },
  };
}
