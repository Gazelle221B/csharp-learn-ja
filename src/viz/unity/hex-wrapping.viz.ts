import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import { shape, type Point } from './hex-surface-shapes';

const examples = {
  neighbors: {
    title: '20列の両端を隣どうしにする',
    notes: [
      '行6の列0と列19を見ます。つながない地図では、列0の西にセルがありません。',
      '東西をつなぐと、列0の西は列19です。列19の東も列0へ戻ります。',
      '偶数の行6では、列0の南西は行5の列19です。斜めの隣もつなぎます。',
      '奇数の行7では、列19の南東が行6の列0です。六方向の関係を保てます。',
    ],
  },
  distance: {
    title: '列0から列19への距離を比べる',
    notes: [
      '全20列、同じ行6です。列0の座標は(-3,6)、列19は(16,6)です。',
      '通常の位置では、三軸の差は19、19、0です。合計38を2で割ると19歩です。',
      '目的地を西へ20列移すと(-4,6)です。三軸の差は1、1、0となり、1歩です。',
      '通常、西へ一周、東へ一周の距離から最小を選びます。答えは1歩です。',
    ],
  },
  columns: {
    title: '5列ずつの組をカメラの周りへ移す',
    notes: [
      '全20列を5列ずつに分けると、組の列は0、1、2、3の四本です。',
      'カメラが組の列0の左半分へ来ると、左側に見せる組がありません。',
      '遠い列2と列3を、地図の横幅346.410だけ左へ移します。カメラの左右に二本ずつ並びます。',
      'カメラが組の列3の左半分へ来たら、列2と列3を元へ戻し、列0を横幅だけ右へ移します。',
    ],
  },
  noise: {
    title: '境目の二つのノイズを混ぜる',
    notes: [
      'セルの横幅をdとします。境目付近では、その位置と一周先の位置でノイズを読みます。',
      'x=0.5dでは、混ぜる割合x/d−0.5は0です。一周先の値を使います。',
      'x=dでは割合0.5です。この位置の値と一周先の値を半分ずつ混ぜます。',
      'x=1.5dで割合1になります。この位置の値だけへ滑らかに移ります。',
    ],
  },
};
type Kind = keyof typeof examples;

function hex(svg: SVGSVGElement, x: number, y: number, radius: number, lines: string[], active: boolean) {
  const points = Array.from({ length: 6 }, (_, i): Point => {
    const angle = i * Math.PI / 3 - Math.PI / 2;
    return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius];
  });
  shape(svg, points, active ? 'value' : 'neutral', 24);
  lines.forEach((line, i) => label(svg, x, y + (i - (lines.length - 1) / 2) * 19,
    line, { align: 'middle', size: 12, bold: i === 0 }));
}

export default {
  title: '東西をつなぐ六角形の地図',
  summary: '隣のセル、最短の距離、組の移動、ノイズのつなぎ目を具体的な数で追います。',
  mount(el, ctx, props = {}) {
    const kind: Kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? props.kind as Kind : 'neighbors';
    const { title, notes } = examples[kind];
    return mountPlayer(el, ctx, {
      title, summary: notes.join(' '), steps: () => notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 460, notes[step]!);
        const mid = width / 2;
        if (kind === 'neighbors') {
          // Odd rows sit half a cell to the east, as on the map.
          const radius = Math.min(width * .18, 62), half = radius * Math.sqrt(3) / 2;
          label(svg, mid, 24, '右上が北東、左下が南西', { align: 'middle', size: 12 });
          if (step >= 3) hex(svg, mid, 190 - radius * 1.5, radius, ['列19', '行7'], true);
          if (step >= 1) hex(svg, mid - half, 190, radius, ['列19', '行6'], step === 1);
          if (step >= 2) hex(svg, mid, 190 + radius * 1.5, radius, ['列19', '行5'], step === 2);
          hex(svg, mid + half, 190, radius, ['列0', '行6'], true);
        } else if (kind === 'distance') {
          const radius = 43, half = radius * Math.sqrt(3) / 2;
          const west = 12 + half, start = west + half * 2, east = width - 12 - half;
          hex(svg, start, 124, radius, ['列0', '(-3,6)'], true);
          hex(svg, east, 124, radius, ['列19', '(16,6)'], step < 2);
          label(svg, (start + east) / 2, 124, '…', { align: 'middle', bold: true });
          if (step >= 1) {
            arrow(svg, start, 196, east, 196, 'neutral');
            label(svg, (start + east) / 2, 219, '通常は19歩', { align: 'middle' });
          }
          if (step >= 2) {
            hex(svg, west, 124, radius, ['列19', '(-4,6)'], true);
            arrow(svg, start, 270, west, 270, 'reference');
            label(svg, west - half, 295, '西へ一周ずらすと1歩', { bold: true });
          }
        } else if (kind === 'columns') {
          const padding = 14, pitch = (width - padding * 2) / 4;
          const order = step === 2 ? [2, 3, 0, 1] : step === 3 ? [1, 2, 3, 0] : [0, 1, 2, 3];
          label(svg, mid, 34, '一つの組は5列×5行', { align: 'middle', bold: true });
          const camera = padding + pitch * [2, .25, 2.25, 2.25][step]!;
          label(svg, camera, 72, 'カメラ', { align: step === 1 ? 'start' : 'middle', size: 12, bold: true });
          arrow(svg, camera, 84, camera, 108, 'value');
          order.forEach((column, i) => {
            const x = padding + i * pitch;
            box(svg, x + 2, 112, pitch - 4, 131, [String(column)], column === [-1, 0, 0, 3][step] ? 'reference' : 'neutral');
            label(svg, x + pitch / 2, 270, `${column * 5}〜${column * 5 + 4}`, { align: 'middle', size: 12 });
          });
          if (step >= 2) label(svg, mid, 310, step === 2 ? '列2・3を左へ346.410移す' : '列0を右へ346.410移す', { align: 'middle' });
        } else {
          label(svg, mid, 33, '混ぜる帯はセル一つ分', { align: 'middle', bold: true });
          const padding = 25, span = width - padding * 2;
          arrow(svg, padding, 230, width - padding, 230);
          ['0.5d', 'd', '1.5d'].forEach((text, i) => {
            const x = padding + span * (i / 2);
            label(svg, x, 260, text, { align: 'middle' });
            box(svg, x - 21, 139, 42, 63, [String(i * .5)], step === i + 1 ? 'reference' : 'neutral');
          });
          label(svg, mid, 301, '一周先の値 → この位置の値', { align: 'middle' });
        }
        box(svg, 12, 359, width - 24, 80, kind === 'neighbors'
          ? [['つながない', '西へは進めない'], ['東西が隣になる', '19 → 0 → 1'], ['偶数行の斜めもつなぐ', '(0,6) → (19,5)'], ['奇数行の斜めもつなぐ', '(19,7) → (0,6)']][step]!
          : kind === 'distance' ? [['同じ行の両端', '全20列'], ['(19 + 19 + 0) ÷ 2', '19歩'], ['(1 + 1 + 0) ÷ 2', '1歩'], ['最小の距離を採る', '1歩']][step]!
          : kind === 'columns' ? [['5列ずつの四本', 'セルの総数は変わらない'], ['カメラは組の列0', '左側が空いている'], ['横幅20 × 17.320508', '約346.410'], ['カメラは組の列3', '列0だけを右へ移す']][step]!
          : [['割合はx/d−0.5', '0から1の間で混ぜる'], ['割合0', '一周先を使う'], ['割合0.5', '半分ずつ使う'], ['割合1', 'この位置を使う']][step]!, 'reference');
      },
    });
  },
} satisfies VizModule;
