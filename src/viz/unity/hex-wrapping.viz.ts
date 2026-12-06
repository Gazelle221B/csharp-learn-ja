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
      'カメラが組の列0へ来ると、列0と列1を右側に、列2と列3を左側に置きます。',
      '列2と列3を地図の横幅346.410だけ左へ移します。セルの値や隣の関係は同じです。',
      'カメラが組の列3へ来たら、今度は列0を横幅だけ右へ移します。',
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
          const pitch = Math.min(width * .34, 160);
          const radius = Math.min(width * .19, 67);
          label(svg, mid, 32, '列19の東に列0が続く', { align: 'middle', bold: true });
          hex(svg, mid - pitch / 2, 142, radius, ['列19', '行6'], step >= 1);
          hex(svg, mid + pitch / 2, 142, radius, ['列0', '行6'], true);
          if (step >= 1) arrow(svg, mid - 20, 235, mid + 20, 235, 'reference');
          if (step >= 2) hex(svg, mid - pitch / 2, 270, radius * .78, ['列19', '行5'], true);
        } else if (kind === 'distance') {
          hex(svg, mid - width * .24, 124, 49, ['列0', '(-3,6)'], true);
          hex(svg, mid + width * .24, 124, 49, ['列19', '(16,6)'], true);
          arrow(svg, mid - width * .2, 199, mid + width * .2, 199, 'neutral');
          label(svg, mid, 222, '通常は19歩', { align: 'middle' });
          if (step >= 2) {
            arrow(svg, mid - width * .2, 282, mid + width * .2, 282, 'reference');
            label(svg, mid, 306, '西へ一周ずらすと1歩', { align: 'middle', bold: true });
          }
        } else if (kind === 'columns') {
          const padding = 14, pitch = (width - padding * 2) / 4;
          const order = step === 2 ? [2, 3, 0, 1] : step === 3 ? [1, 2, 3, 0] : [0, 1, 2, 3];
          label(svg, mid, 34, '一つの組は5列×5行', { align: 'middle', bold: true });
          order.forEach((column, i) => {
            const x = padding + i * pitch;
            box(svg, x + 2, 112, pitch - 4, 131, [String(column)], column === (step === 3 ? 3 : 0) ? 'reference' : 'neutral');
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
          : kind === 'columns' ? [['5列ずつの四本', 'セルの総数は変わらない'], ['中心は組の列0', '列2・3が遠くなる'], ['横幅20 × 17.320508', '約346.410'], ['中心は組の列3', '列0を右へ移す']][step]!
          : [['割合はx/d−0.5', '0から1の間で混ぜる'], ['割合0', '一周先を使う'], ['割合0.5', '半分ずつ使う'], ['割合1', 'この位置を使う']][step]!, 'reference');
      },
    });
  },
} satisfies VizModule;
