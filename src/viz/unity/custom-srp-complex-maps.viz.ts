import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const uvNotes = [
  '板の左端が0、右端が1です。印を付けた地点は左から0.375の所です。',
  '大きな模様を横に一度貼ります。印の地点は画像でも0.375です。',
  '傷の画像を横に四度貼ります。読む座標は1.5で、二番目の繰り返しの中央です。',
];

const normalNotes = [
  '板の上には、画像の右と板の正面に当たる二本の矢印があります。画像の上は図の奥を向くため、この断面には描きません。',
  '画像から読んだ向きは、右へ0.6、正面へ0.8です。二本をその長さにしてつなぎ、斜めの矢印を求めます。',
  '板を回すと、二本の基準も一緒に回ります。画像から読む0.6と0.8は同じでも、世界での矢印の向きは変わります。',
];

export default {
  title: '板の座標と矢印',
  summary: '同じ地点から二枚の画像を読んで、板に合わせた向きを作ります。',
  mount(el, ctx, props = {}) {
    const showUv = props.kind === 'uv';
    const notes = showUv ? uvNotes : normalNotes;
    return mountPlayer(el, ctx, {
      title: showUv ? '板の一点から画像の位置を求める' : '板の向きに合わせて矢印を作る',
      summary: notes.join(' '),
      steps: () => notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 310, notes[step]!);
        const middle = width / 2;
        if (showUv) {
          const left = 13;
          const span = width - left * 2;
          const position = left + span * .375;
          box(svg, left, 43, span, 45, [], 'neutral');
          label(svg, left + 7, 66, '0');
          label(svg, width - left - 7, 66, '1', { align: 'end' });
          label(svg, position, 29, '板の 0.375', { align: 'middle', tone: 'accent' });
          arrow(svg, position, 40, position, 97, 'accent');
          if (step >= 1) {
            box(svg, left, 115, span, 52, ['大きな模様 × 1'], 'reference');
            arrow(svg, position, 97, position, 114, 'accent');
            label(svg, position, 185, '読む位置 0.375', { align: 'middle' });
          }
          if (step === 2) {
            const tile = span / 4;
            for (let index = 0; index < 4; index++) {
              box(svg, left + tile * index, 226, tile - 2, 40, [String(index + 1)],
                index === 1 ? 'heap' : 'neutral');
            }
            arrow(svg, position, 200, position, 225, 'accent');
            label(svg, position, 287, '2番目の中央', { align: 'middle' });
          }
          return;
        }

        const radians = step === 2 ? Math.PI / 6 : 0;
        const right = [Math.cos(radians), Math.sin(radians)];
        const up = [Math.sin(radians), -Math.cos(radians)];
        const scale = Math.min(width * .29, 105);
        const y = 200;
        const point = (t: number, n: number): [number, number] => [
          middle + scale * (t * right[0]! + n * up[0]!),
          y + scale * (t * right[1]! + n * up[1]!),
        ];
        arrow(svg, ...point(-1, 0), ...point(1.18, 0), 'reference');
        arrow(svg, middle, y, ...point(0, 1.38), 'value');
        label(svg, ...point(1, -.23), '右', { align: 'middle', tone: 'reference' });
        label(svg, ...point(-.23, 1.46), '正面', { align: 'end', tone: 'value' });
        if (step > 0) {
          arrow(svg, ...point(.6, 0), ...point(.6, .8), 'value');
          arrow(svg, middle, y, ...point(.6, .8), 'heap');
          label(svg, ...point(.45, -.22), '0.6', { align: 'middle' });
          label(svg, ...point(.77, .38), '0.8');
        }
        box(svg, 10, 259, width - 20, 43, [
          step === 0 ? '板の断面' : step === 1 ? '右 0.6 ＋ 正面 0.8' : '板を30度回した後',
        ], 'accent');
      },
    });
  },
} satisfies VizModule;
