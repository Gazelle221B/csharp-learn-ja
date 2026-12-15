// 図の段組みの回帰検査で使う部品。ソースの CSS と描画関数だけで画面を作り、dist もサーバーも使いません。
import { chromium } from 'playwright';

/** 文字 200% は、ブラウザの文字サイズ設定と同じく rem の基準だけを 2 倍にします。 */
export const screens = [
  { name: '375px・文字 200%', width: 375, rootPx: 32 },
  { name: '320px', width: 320, rootPx: 16 },
  { name: '375px', width: 375, rootPx: 16 },
  { name: '1280px', width: 1280, rootPx: 16 },
];

/** ページの中で動く検査。外の変数は使いません。 */
function inspect(htmls) {
  const main = document.querySelector('main');
  const problems = new Set();
  for (const { label, html } of htmls) {
    if (html !== undefined) main.innerHTML = html;
    const report = (text) => problems.add(`${label}: ${text}`);
    const texts = [];
    const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const { currentNode: node } = walker;
      const owner = node.parentElement;
      if (!node.data.trim() || owner.closest('svg, select, style, script') || !owner.checkVisibility()) continue;
      // 行末の空白は、見えないまま枠の外に掛かることがあるので、空白でない文字だけを測り、行ごとにまとめる。
      const rows = new Map();
      for (const { 0: word, index } of node.data.matchAll(/\S+/g)) {
        const range = document.createRange();
        range.setStart(node, index);
        range.setEnd(node, index + word.length);
        for (const { left, right, top, bottom } of range.getClientRects()) {
          const row = rows.get(Math.round(top)) ?? { left, right, top, bottom };
          rows.set(Math.round(top), { ...row, left: Math.min(row.left, left), right: Math.max(row.right, right) });
        }
      }
      const boxes = [...rows.values()];
      texts.push({ name: `${owner.className || owner.localName}「${node.data.trim().slice(0, 12)}」`, owner, boxes });
    }
    if (!texts.length) report('文字が 1 つもない');
    if (document.documentElement.scrollWidth > innerWidth) report(`ページの横はみ出し ${document.documentElement.scrollWidth - innerWidth}px`);
    for (const { name, owner, boxes } of texts) {
      // 自分を囲む枠のどれかから 1px より多く出ていれば、切れているか、隣に重なっている。
      // 回した矢印は、行の高さと字の高さの差が横に出るので、外側の枠から調べる。
      for (let outer = getComputedStyle(owner).rotate === 'none' ? owner : owner.parentElement; outer !== main; outer = outer.parentElement) {
        const frame = outer.getBoundingClientRect();
        if (boxes.some(({ left, right }) => right > frame.right + 1 || left < frame.left - 1)) {
          report(`${name} が枠 ${outer.className || outer.localName} から出ている`);
          break;
        }
      }
      const lines = boxes.length;
      const widest = Math.max(...boxes.map(({ left, right }) => right - left)) / parseFloat(getComputedStyle(owner).fontSize);
      if (lines >= 3 && widest < 4) report(`${name} の列がつぶれて ${lines} 行になっている`);
    }
    texts.forEach((first, index) => {
      for (const second of texts.slice(index + 1)) {
        const hit = first.boxes.some((a) => second.boxes.some((b) =>
          Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1
          && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > Math.min(a.bottom - a.top, b.bottom - b.top) * .4));
        if (hit) report(`${first.name} と ${second.name} が重なっている`);
      }
    });
  }
  return [...problems];
}

/** 色の値は段組みに関係しないので、サイトの変数は代わりの値で足ります。 */
const base = `*{box-sizing:border-box}body,figure,ul,ol,p{margin:0}body{font:1rem/1.8 sans-serif}main{padding:1rem;max-width:50rem}
  code,pre,samp{font-family:monospace}:root{--sl-font-mono:monospace}`;

export async function withBrowser(run) {
  const browser = await chromium.launch({ headless: true });
  try { return await run(browser); } finally { await browser.close(); }
}

export async function openScreen(browser, { width, rootPx }, css) {
  const page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: 'reduce' });
  await page.setContent(`<!doctype html><html lang="ja" style="font-size:${rootPx}px"><style>${base}${css}</style><body><main></main>`);
  return page;
}

/** htmls の { label, html } を順に表示し、見つけた崩れを文で返します。html を省くと、今の画面を調べます。 */
export const findProblems = (page, htmls) => page.evaluate(inspect, htmls);
