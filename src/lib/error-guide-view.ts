import { chooseErrorGuide, learnLink, splitCode } from './error-guide.mjs';
import { pageHref } from './page-href';
import type { RunResult } from './runner';

interface GuidePageData {
  reached: string[];
  titles: Record<string, string>;
  /** 今いるページ。 */
  here?: string;
  /** 今いるページの見出しの文字から、その位置(id)への表。 */
  anchors: Record<string, string>;
}

let pageData: GuidePageData | undefined;
function readPageData(): GuidePageData {
  if (pageData) return pageData;
  const script = document.querySelector<HTMLScriptElement>('script[data-error-guide]');
  let data: Partial<GuidePageData> = {};
  try { data = JSON.parse(script?.textContent || '{}'); } catch { /* Show only the always-on parts. */ }
  pageData = { reached: data.reached ?? [], titles: data.titles ?? {}, here: data.here, anchors: data.anchors ?? {} };
  return pageData;
}

function withCode(element: HTMLElement, text: string) {
  element.replaceChildren(...splitCode(text).map(({ code, text }) => {
    if (!code) return document.createTextNode(text);
    const item = document.createElement('code');
    item.textContent = text;
    return item;
  }));
  return element;
}

/**
 * 1 件目のエラーの下に、日本語の 1 文と、閉じた「まず確かめる所」を付ける。
 * 表に無い番号なら何もしない。
 */
export function attachErrorGuide(items: HTMLElement[], diagnostics: RunResult['diagnostics']) {
  const { reached, titles, here, anchors } = readPageData();
  const guide = chooseErrorGuide(diagnostics, reached);
  const item = guide && items[guide.index];
  if (!guide || !item) return;

  const box = document.createElement('div');
  box.className = 'error-guide';
  box.dataset.errorGuide = guide.id;
  box.append(withCode(document.createElement('p'), guide.means));

  const details = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = 'まず確かめる所';
  details.append(summary);
  if (guide.checks.length) {
    const list = document.createElement('ul');
    list.append(...guide.checks.map((check) => withCode(document.createElement('li'), check)));
    details.append(list);
  }
  // 今いるページへのリンクは、開き直すと書いたコードと診断が消えるので、見出しへ移るだけにする
  const target = learnLink(guide, here, anchors);
  if (target) {
    const learn = document.createElement('p');
    const link = document.createElement('a');
    if ('page' in target) {
      link.href = pageHref(target.page);
      link.textContent = `「${titles[target.page] ?? '学ぶページ'}」のページを開く`;
    } else {
      link.href = `#${target.anchor}`;
      link.textContent = `このページの「${target.section}」へ移る`;
    }
    learn.append(link);
    details.append(learn);
  }
  box.append(details);

  if (guide.more) {
    const more = document.createElement('p');
    more.textContent = '1つ目を直して、もう一度実行します。';
    box.append(more);
  }
  item.append(box);
}
