import type { VizModule } from '../index';
import type { Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import './course-viz.css';

interface FlowStep {
  title: string;
  activeParts: number[]; // 0: 入力, 1: 確認, 2: 計算・判断, 3: 表示・保存
  detour: boolean;
  sampleIn: string;
  sampleOut: string;
  badge: string;
  note: string;
}

const defaultTitle = '最終課題の部品とデータの流れ';
const defaultSummary = 'ミニ盆栽の水やり記録を例に、入力・確認・計算メソッド・結果表示の4つの部品と、普段・境目・誤りの入力がどう流れるかを確認します。';

const parts = [
  { name: '① 入力を受ける', sub: '文字やファイル' },
  { name: '② 入力を確認', sub: '空欄・範囲外' },
  { name: '③ 計算メソッド', sub: '入出力と分ける' },
  { name: '④ 表示と保存', sub: '画面・ファイル' },
];

const flowSteps: FlowStep[] = [
  {
    title: '全体像：4つの部品に分ける',
    activeParts: [0, 1, 2, 3],
    detour: false,
    sampleIn: '鉢の名前と経過日数',
    sampleOut: '確認が必要な鉢の一覧',
    badge: '設計の全体像',
    note: '最終課題は「入力を読む」「正しさを確かめる」「中心の計算・判断メソッド」「結果を表示・保存する」の4部品に分けると、確かめやすくなります。',
  },
  {
    title: '普段の入力が通る道',
    activeParts: [0, 1, 2, 3],
    detour: false,
    sampleIn: '松: 1日 / 楓: 4日',
    sampleOut: '水やりが必要: 楓（4日）',
    badge: '普段の入力（4日）',
    note: 'まず普段の入力を通します。経過日数 1日 と 4日 は正しい値なので確認を通り、3日以上を判定するメソッドで「楓」だけが選ばれて表示されます。',
  },
  {
    title: '境目の入力を確かめる',
    activeParts: [0, 1, 2, 3],
    detour: false,
    sampleIn: '苔: 3日（境目の値）',
    sampleOut: '水やりが必要: 苔（3日）',
    badge: '境目の入力（3日）',
    note: '条件が切り替わるちょうど 3日 を通します。「3日以上」に 3日 が含まれるかどうかは、計算メソッドだけを呼び出して確かめられます。',
  },
  {
    title: '誤った入力を止める道',
    activeParts: [0, 1],
    detour: true,
    sampleIn: '松: -1日 または 空欄',
    sampleOut: '理由を表示して聞き直す',
    badge: '誤った入力（-1）',
    note: '日数として扱えない -1 や空欄は「② 入力を確認」で止めます。計算メソッドへ渡さず、理由を伝えて聞き直す動きを決めておきます。',
  },
  {
    title: '3パターンの確認と公開準備',
    activeParts: [0, 1, 2, 3],
    detour: false,
    sampleIn: 'README.md + 見本データ',
    sampleOut: 'dotnet run で再現・公開',
    badge: '確認と公開',
    note: '普段・境目・誤りの3つが動くことを確かめたら、実行手順と入出力例を README.md にまとめ、見本データと一緒にリポジトリへ公開します。',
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
      steps: () => flowSteps.map((s) => s.note),
      render(stage, index, width) {
        const step = flowSteps[index]!;
        const active = new Set(step.activeParts);
        const root = el('div', 'viz-course');

        const pills = el('div', 'viz-course-pills');
        const mainPill = el('span', 'viz-course-pill', step.title);
        mainPill.dataset.active = 'true';
        const badge = el('span', 'viz-course-badge', step.badge);
        badge.dataset.tone = step.detour ? 'warning' : 'value';
        pills.append(mainPill, badge);
        root.append(pills);

        const isWide = width >= 660;
        const innerW = Math.max(260, Math.floor(width));

        if (isWide) {
          const gap = 22;
          const cardW = Math.floor((innerW - 16 - gap * 3) / 4);
          const cardH = 66;
          const svg = canvas(root, innerW, 174, summary);

          parts.forEach((p, i) => {
            const x = 8 + i * (cardW + gap);
            const y = 14;
            const on = active.has(i);
            const tone: Tone = !on ? 'neutral' : (step.detour && i === 1 ? 'warning' : i === 2 ? 'accent' : 'value');
            const mark = on ? (step.detour && i === 1 ? '✕ ' : '▶ ') : '';
            box(svg, x, y, cardW, cardH, [mark + p.name, p.sub], tone);
            if (i < parts.length - 1) {
              const flowOn = active.has(i) && active.has(i + 1) && !step.detour;
              arrow(svg, x + cardW + 3, y + cardH / 2, x + cardW + gap - 3, y + cardH / 2, flowOn ? 'accent' : 'neutral');
            }
          });

          const p1x = 8 + 1 * (cardW + gap);
          const detourX = p1x;
          const detourW = Math.min(innerW - detourX - 8, cardW * 2 + gap);
          arrow(svg, p1x + cardW / 2, 82, p1x + cardW / 2, 104, step.detour ? 'warning' : 'neutral');
          box(
            svg,
            detourX,
            106,
            detourW,
            54,
            [step.detour ? '▶ 誤った入力の戻り道' : '誤った入力の戻り道', '理由を出して ① へ聞き直す'],
            step.detour ? 'warning' : 'neutral',
          );
          label(svg, 12, 134, '例: 水やり記録', { size: 12, tone: 'neutral' });
        } else {
          const rowH = 54;
          const gap = 16;
          const svg = canvas(root, innerW, parts.length * (rowH + gap) + 72, summary);
          parts.forEach((p, i) => {
            const y = 8 + i * (rowH + gap);
            const on = active.has(i);
            const tone: Tone = !on ? 'neutral' : (step.detour && i === 1 ? 'warning' : i === 2 ? 'accent' : 'value');
            const mark = on ? (step.detour && i === 1 ? '✕ ' : '▶ ') : '';
            box(svg, 8, y, innerW - 16, rowH, [mark + p.name, p.sub], tone);
            if (i < parts.length - 1) {
              const flowOn = active.has(i) && active.has(i + 1) && !step.detour;
              arrow(svg, innerW / 2, y + rowH + 2, innerW / 2, y + rowH + gap - 2, flowOn ? 'accent' : 'neutral');
            }
          });
          const dy = 8 + parts.length * (rowH + gap);
          box(
            svg,
            8,
            dy,
            innerW - 16,
            56,
            [step.detour ? '▶ ② で止まったときの戻り道' : '② で止まったときの戻り道', '理由を出して ① へ聞き直す'],
            step.detour ? 'warning' : 'neutral',
          );
        }

        const strip = el('div', 'viz-lens');
        strip.append(el('p', 'viz-lens-title', 'この段階で流れるデータ（ミニ盆栽の水やり記録の例）'));
        const row = el('div', 'viz-parts-row');
        const inSlot = el('div', 'viz-part-slot');
        inSlot.dataset.status = 'accent';
        inSlot.append(el('span', 'viz-part-text', step.sampleIn), el('span', 'viz-part-label', '▶ 入るデータ'));

        const outSlot = el('div', 'viz-part-slot');
        outSlot.dataset.status = step.detour ? 'warn' : 'ok';
        outSlot.append(
          el('span', 'viz-part-text', step.sampleOut),
          el('span', 'viz-part-label', step.detour ? '✕ 止めて案内' : '✓ 届く結果'),
        );
        row.append(inSlot, outSlot);
        strip.append(row);
        root.append(strip);

        const legend = el('div', 'viz-legend');
        legend.append(
          el('span', undefined, '▶ = データが通る部品'),
          el('span', undefined, '✕ = 誤りを止める場所'),
        );
        root.append(legend);
        stage.append(root);
      },
    });
  },
} satisfies VizModule;
