import type { VizModule } from '../index';
import type { Tone } from '../_lib/palette';
import { palette } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas } from '../_lib/svg';
import './course-viz.css';

interface RoadmapStage {
  weeks: string;
  heading: string;
  gain: string;
  tools: string[];
  tone: Tone;
  note: string;
}

const defaultTitle = '週ごとに道具が増えていく道のり';
const defaultSummary = '第0週から第9週、そして最終課題まで、毎週どんな道具が増えてできることが広がるかを6段階でたどります。';

const stages: RoadmapStage[] = [
  {
    weeks: '第0〜1週',
    heading: '入力・計算・分岐',
    gain: '1回の入力から答えを返す',
    tools: ['文字と数の扱い', '処理のまとまり', '条件による切り替え'],
    tone: 'reference',
    note: '第0週で文字と数を受け取って計算し、第1週で条件に応じて表示を切り替えます。ここでプログラムの基本の1往復ができるようになります。',
  },
  {
    weeks: '第2〜3週',
    heading: '繰り返しと備え',
    gain: '何行でも・入力ミスでも動く',
    tools: ['同じ処理の繰り返し', '複数の値のまとまり', '読めない入力への対応'],
    tone: 'value',
    note: '第2週で何件もの値をまとめて扱い、第3週で数字として読めない入力が来ても止まらず聞き直せるようにします。',
  },
  {
    weeks: '第4〜5週',
    heading: '道具と確かめ',
    gain: '道具を使い、正しさを検証する',
    tools: ['計算・書式・乱数・JSON', '小さな処理の切り出し', '期待と実際の比較'],
    tone: 'accent',
    note: '第4週で .NET に用意された道具を探して使い、第5週で「計算が合っているか」を自動で確かめる考え方を身につけます。',
  },
  {
    weeks: '第6〜7週',
    heading: 'ファイルと形',
    gain: '外部の表や記号を安全に扱う',
    tools: ['ファイルの読み書き', '表データ（CSV）の集計', '文字の並び方の検査'],
    tone: 'heap',
    note: '第6週でファイルから読んで別ファイルへ残し、第7週で番号や時刻などの文字の形を正確に調べられるようになります。',
  },
  {
    weeks: '第8〜9週',
    heading: '整理と一覧加工',
    gain: '値と操作をまとめ、一覧を加工する',
    tools: ['値と操作のまとまり', '一覧の絞り込みと集計', '状態切り替え・待ち処理'],
    tone: 'stack',
    note: '第8週で関係する値と操作をひとまとめにし、第9週で一覧の絞り込み・状態管理・完了を待つ処理を学びます。',
  },
  {
    weeks: '最終課題',
    heading: '自由制作と公開',
    gain: '必要な道具を選んで1本完成させる',
    tools: ['題材の設計', '普段・境目・誤りの確認', '説明文と公開'],
    tone: 'success',
    note: '最終課題では、第0〜9週で集めた道具の中から自分の題材に合うものを選び、1本のプログラムとして仕上げて公開します。',
  },
];

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export default {
  title: defaultTitle,
  summary: defaultSummary,
  mount(elRoot, ctx, rawProps = {}) {
    const title = typeof rawProps.title === 'string' ? rawProps.title : defaultTitle;
    const summary = typeof rawProps.summary === 'string' ? rawProps.summary : defaultSummary;

    return mountPlayer(elRoot, ctx, {
      title,
      summary,
      steps: () => stages.map((s) => s.note),
      render(stage, index, width) {
        const current = stages[index]!;
        const root = el('div', 'viz-course');

        const isWide = width >= 540;
        const innerW = Math.max(260, Math.floor(width));

        if (isWide) {
          const cols = 3;
          const gapX = 22;
          const gapY = 26;
          const cardW = Math.floor((innerW - 16 - (cols - 1) * gapX) / cols);
          const cardH = 60;
          const svg = canvas(root, innerW, cardH * 2 + gapY + 20, summary);

          stages.forEach((s, i) => {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const x = 8 + col * (cardW + gapX);
            const y = 10 + row * (cardH + gapY);
            const status = i === index ? '▶ ' : i < index ? '✓ ' : '';
            const tone: Tone = i === index ? s.tone : i < index ? 'value' : 'neutral';
            box(svg, x, y, cardW, cardH, [status + s.weeks, s.heading], tone);

            if (col < cols - 1) {
              arrow(svg, x + cardW + 3, y + cardH / 2, x + cardW + gapX - 3, y + cardH / 2, i < index ? 'value' : 'neutral');
            } else if (row === 0) {
              const midY = y + cardH + gapY / 2;
              const stroke = i < index ? palette.value : palette.neutral;
              const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
              p.setAttribute('d', `M ${x + cardW / 2} ${y + cardH + 2} L ${x + cardW / 2} ${midY} L ${8 + cardW / 2} ${midY} L ${8 + cardW / 2} ${y + cardH + gapY - 2}`);
              p.setAttribute('fill', 'none');
              p.setAttribute('stroke', stroke);
              p.setAttribute('stroke-width', '2');
              svg.append(p);
            }
          });
        } else {
          const rowH = 52;
          const gapY = 14;
          const svg = canvas(root, innerW, stages.length * (rowH + gapY) + 8, summary);
          stages.forEach((s, i) => {
            const y = 6 + i * (rowH + gapY);
            const status = i === index ? '▶ ' : i < index ? '✓ ' : '';
            const tone: Tone = i === index ? s.tone : i < index ? 'value' : 'neutral';
            box(svg, 8, y, innerW - 16, rowH, [`${status}${s.weeks}：${s.heading}`], tone);
            if (i < stages.length - 1) {
              arrow(svg, innerW / 2, y + rowH + 2, innerW / 2, y + rowH + gapY - 2, i < index ? 'value' : 'neutral');
            }
          });
        }

        // Cumulative toolkit shelf
        const shelf = el('div', 'viz-lens');
        const head = el('p', 'viz-lens-title');
        head.append(document.createTextNode(`${current.weeks}でできるようになること：${current.gain}`));
        shelf.append(head);

        const pills = el('div', 'viz-course-pills');
        stages.slice(0, index + 1).forEach((s, sIdx) => {
          const isNew = sIdx === index;
          for (const t of s.tools) {
            const pill = el('span', 'viz-course-pill', (isNew ? '★ ' : '✓ ') + t);
            if (isNew) pill.dataset.active = 'true';
            pills.append(pill);
          }
        });
        shelf.append(pills);

        const legend = el('div', 'viz-legend');
        legend.append(
          el('span', undefined, `★ = ${current.weeks}で増える道具`),
          el('span', undefined, '✓ = 前の週までに覚えた道具'),
        );
        shelf.append(legend);
        root.append(shelf);
        stage.append(root);
      },
    });
  },
} satisfies VizModule;
