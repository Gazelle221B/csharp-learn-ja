import { chooseGuide, learnLink, splitCode, stoppedAtText, type GuideContent } from './error-guide.mjs';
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

function paragraph(text: string) {
  const element = document.createElement('p');
  element.textContent = text;
  return element;
}

/** 日本語の 1 文と、閉じた「まず確かめる所」(問いと学ぶページへのリンク)の箱を作る。 */
function guideBox(guide: GuideContent) {
  const { titles, here, anchors } = readPageData();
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
  return box;
}

/**
 * 1 回の実行の結果に、補足を 1 つだけ付ける。
 * コンパイルエラーがあれば 1 件目のエラーの下に、無ければ実行を止めた例外の補足を「標準エラー・実行時例外」の欄の下に付け、
 * 止まった行が分かれば 1 文添える。表に無ければ何も足さない。
 * 欄は実行のたびに使い回すので、前の補足は先に外す(診断の欄は呼ぶ側が作り直す)。
 */
export function attachErrorGuide(items: HTMLElement[], errors: HTMLElement, output: Pick<RunResult, 'diagnostics' | 'exception'>) {
  errors.querySelector(':scope > .error-guide')?.remove();
  const { reached, here } = readPageData();
  const guide = chooseGuide(output, reached, here);
  if (!guide) return;
  const box = guideBox(guide);
  if (guide.kind === 'compile') {
    if (guide.more) box.append(paragraph('1つ目を直して、もう一度実行します。'));
    items[guide.index]?.append(box);
  } else {
    if (guide.line) box.firstElementChild!.after(paragraph(stoppedAtText(guide.line)));
    errors.append(box);
  }
}
