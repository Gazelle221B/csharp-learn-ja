import type { VizModule } from '../index';
import { palette } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { canvas } from '../_lib/svg';
import './course-viz.css';

interface ToolItem {
  name: string;
  role: string;
  note: string;
  problems: number[]; // 0-based indices into problems[]
}

interface ProblemItem {
  title: string;
  difficulty: string;
  goal: string;
}

interface WeekMapProps {
  title?: string;
  summary?: string;
  overviewNote?: string;
  tools?: ToolItem[];
  problems?: ProblemItem[];
}

const defaultTitle = '今週の新しい道具と課題の対応';
const defaultSummary = 'この週で新しく学ぶ道具と、どの課題でその道具を使うのかの対応を段階ごとに確認します。';

const fallbackTools: ToolItem[] = [
  { name: 'ReadLine / WriteLine', role: '1行の入力と表示', note: '入力を読み、結果を表示する基本の流れはすべての課題で使います。', problems: [0, 1, 2, 3] },
  { name: 'Trim / Replace', role: '文字の空白整理と置き換え', note: '両端の空白を取ったり、記号を置き換えたりする課題で使います。', problems: [0, 1] },
  { name: 'int.Parse と計算', role: '数字を整数にして計算', note: '入力の数字を整数に変えて掛け算や割り算をする課題で使います。', problems: [2, 3] },
];

const fallbackProblems: ProblemItem[] = [
  { title: 'かさ札の名前を整える', difficulty: 'やさしい', goal: '前後の空白を取り除いて札を表示' },
  { title: '回覧メモの目印を清書する', difficulty: 'やさしい', goal: '半角記号を別の目印に置き換え' },
  { title: 'おやつの総数を数える', difficulty: 'ふつう', goal: '袋とばらを合わせて総数を計算' },
  { title: '銭湯の掃除時間をまとめる', difficulty: 'むずかしい', goal: '秒数を分と秒に分けるメソッド' },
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

function svgEl<K extends keyof SVGElementTagNameMap>(
  name: K,
  attrs: Record<string, string | number>,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

export default {
  title: defaultTitle,
  summary: defaultSummary,
  mount(elRoot, ctx, rawProps = {}) {
    const props = rawProps as WeekMapProps;
    const title = props.title ?? defaultTitle;
    const summary = props.summary ?? defaultSummary;
    const tools = Array.isArray(props.tools) && props.tools.length > 0 ? props.tools : fallbackTools;
    const problems = Array.isArray(props.problems) && props.problems.length > 0 ? props.problems : fallbackProblems;

    const overviewNote = props.overviewNote
      ?? `今週は ${tools.length} つの道具を学び、${problems.length} 問の課題で組み合わせて使います。「次へ」で道具ごとの対応を順に確認しましょう。`;

    const steps = [overviewNote, ...tools.map((t) => t.note)];

    return mountPlayer(elRoot, ctx, {
      title,
      summary,
      steps: () => steps,
      render(stage, stepIndex, width) {
        const activeToolIdx = stepIndex - 1; // -1 means overview
        const activeTool = activeToolIdx >= 0 ? tools[activeToolIdx] : undefined;
        const matchedProblems = new Set(activeTool ? activeTool.problems : problems.map((_, i) => i));
        const isWide = width >= 580;

        const root = el('div', 'viz-course');

        // Status pill bar
        const pills = el('div', 'viz-course-pills');
        const statusPill = el(
          'span',
          'viz-course-pill',
          activeTool ? `注目中の道具: ${activeTool.name}` : '全体像（すべての道具と課題）',
        );
        statusPill.dataset.active = 'true';
        pills.append(statusPill);
        if (activeTool) {
          const countBadge = el('span', 'viz-course-badge', `使う課題: ${activeTool.problems.length} 問`);
          countBadge.dataset.tone = 'value';
          pills.append(countBadge);
        }
        root.append(pills);

        // Two-column grid with SVG connector strip in wide mode, stacked in narrow mode
        const grid = el('div', 'viz-map-grid');
        if (isWide) {
          grid.style.gridTemplateColumns = 'minmax(0, 1fr) 72px minmax(0, 1.15fr)';
          grid.style.alignItems = 'stretch';
        }

        const toolCol = el('div', 'viz-map-col');
        toolCol.append(el('p', 'viz-map-col-title', '① 今週の新しい道具'));
        const toolCards: HTMLElement[] = [];

        tools.forEach((tool, idx) => {
          const card = el('div', 'viz-map-card');
          const isCurrent = idx === activeToolIdx;
          if (isCurrent) card.dataset.highlight = 'tool';
          else if (activeTool) card.dataset.dim = 'true';

          const head = el('div', 'viz-map-card-head');
          head.append(document.createTextNode(`${idx + 1}. ${tool.name}`));
          if (isCurrent) {
            const b = el('span', 'viz-course-badge', '▶ 注目中');
            b.dataset.tone = 'accent';
            head.append(b);
          } else if (!activeTool) {
            const b = el('span', 'viz-course-badge', `${tool.problems.length} 問`);
            b.dataset.tone = 'neutral';
            head.append(b);
          }
          card.append(head, el('p', 'viz-map-card-sub', tool.role));
          toolCol.append(card);
          toolCards.push(card);
        });

        const probCol = el('div', 'viz-map-col');
        probCol.append(el('p', 'viz-map-col-title', '② 今週の課題（やさしい順）'));
        const probCards: HTMLElement[] = [];

        problems.forEach((prob, idx) => {
          const card = el('div', 'viz-map-card');
          const isMatched = activeTool ? matchedProblems.has(idx) : false;
          if (isMatched) card.dataset.highlight = 'problem';
          else if (activeTool) card.dataset.dim = 'true';

          const head = el('div', 'viz-map-card-head');
          head.append(document.createTextNode(`問${idx + 1}: ${prob.title}`));
          const badge = el(
            'span',
            'viz-course-badge',
            activeTool ? (isMatched ? '✓ 使う' : '—') : prob.difficulty,
          );
          badge.dataset.tone = isMatched ? 'value' : 'neutral';
          head.append(badge);

          card.append(head, el('p', 'viz-map-card-sub', prob.goal));
          probCol.append(card);
          probCards.push(card);
        });

        if (isWide) {
          const mid = el('div', 'viz-map-col');
          mid.style.position = 'relative';
          mid.setAttribute('aria-hidden', 'true');
          grid.append(toolCol, mid, probCol);
          root.append(grid);
          stage.append(root);

          // Draw crisp SVG connection curves using real card centers after mount
          const midRect = mid.getBoundingClientRect();
          const h = Math.max(120, Math.round(midRect.height || Math.max(tools.length, problems.length) * 84));
          const svg = canvas(mid, 72, h, '道具と課題を結ぶ対応線');
          const baseTop = midRect.top;
          const getCenterY = (card: HTMLElement, fallbackIdx: number, total: number) => {
            const r = card.getBoundingClientRect();
            if (r.height > 0 && midRect.height > 0) return r.top - baseTop + r.height / 2;
            return ((fallbackIdx + 0.5) / total) * h;
          };

          tools.forEach((tool, tIdx) => {
            const isCurrent = tIdx === activeToolIdx;
            const y1 = getCenterY(toolCards[tIdx]!, tIdx, tools.length);
            tool.problems.forEach((pIdx) => {
              if (pIdx < 0 || pIdx >= probCards.length) return;
              const y2 = getCenterY(probCards[pIdx]!, pIdx, problems.length);
              const color = !activeTool ? palette.neutral : isCurrent ? palette.accent : palette.neutral;
              const path = svgEl('path', {
                d: `M 2 ${y1} C 32 ${y1}, 40 ${y2}, 68 ${y2}`,
                fill: 'none',
                stroke: color,
                'stroke-width': isCurrent ? 3 : 1.5,
                'stroke-dasharray': activeTool && !isCurrent ? '4 4' : 'none',
                opacity: activeTool && !isCurrent ? 0.35 : 0.92,
              });
              svg.append(path);
              if (!activeTool || isCurrent) {
                svg.append(svgEl('circle', { cx: 68, cy: y2, r: isCurrent ? 4 : 2.5, fill: color }));
              }
            });
          });
        } else {
          const arrowDiv = el('div', 'viz-io-arrow', activeTool ? `↓ 「${activeTool.name}」を使う課題` : '↓ それぞれの課題で組み合わせる');
          arrowDiv.style.fontSize = '.8125rem';
          arrowDiv.dataset.active = 'true';
          grid.append(toolCol, arrowDiv, probCol);
          root.append(grid);
          stage.append(root);
        }

        const legend = el('div', 'viz-legend');
        legend.append(
          el('span', undefined, '▶ 注目中 = 選んだ道具'),
          el('span', undefined, '✓ 使う = その道具を使う課題'),
        );
        root.append(legend);
      },
    });
  },
} satisfies VizModule;
