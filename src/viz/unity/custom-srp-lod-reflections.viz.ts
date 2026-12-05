import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const examples = {
  lod: {
    title: '小さく映る形の部品を外す',
    notes: [
      '画面で大きく見える間は、台、胴体、てっぺんの三つが見えます。同じ形を、さらに離れて眺めます。',
      '物が画面に占める高さが小さくなり、てっぺんを外します。両方の段に登録した台と胴体は残ります。',
      'さらに小さくなると台だけになります。台も見分けにくい大きさになった所で、描く候補から外せます。',
    ],
  },
  dither: {
    title: '一つの画素を二つの形で分ける',
    notes: [
      '画素の中心 (0.5, 0.5) から隣り合う四画素のしきい値を、完成版と同じ計算で求めます。',
      '消える形へ0.5を渡すと、しきい値が0.5以下の二つを残します。左上は消え、右上は残ります。',
      '出てくる形へ−0.5を渡すと、反対側の二つを残します。重なる部分では二つを足すと四画素が埋まります。',
    ],
  },
  reflection: {
    title: '面で折り返した向きから箱の面を選ぶ',
    notes: [
      'カメラから面へ進む向きを調べます。ここでは、面の正面を示す矢印に対し、左上から同じ角度で入ります。',
      '面の正面を挟んで反対側へ折り返します。右上へ向かう矢印が、周りの景色を読む向きです。',
      'この向きで六面の画像を包んだ箱を見ます。右面に当たった所の色が、この画素へ返ります。',
    ],
  },
};

export default {
  title: '形の細かさと映り込み',
  summary: '画面に占める大きさ、画素の受け渡し、光が折り返す向きを順に追います。',
  mount(el, ctx, props = {}) {
    const kind = props.kind === 'reflection' || props.kind === 'dither' ? props.kind : 'lod';
    const example = examples[kind];
    return mountPlayer(el, ctx, {
      title: example.title, summary: example.notes.join(' '), steps: () => example.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 324, example.notes[step]!);
        const x = 9, span = width - 18, middle = width / 2;
        if (kind === 'lod') {
          box(svg, x, 24, span, 231, [], 'neutral');
          label(svg, middle, 51, 'カメラの画面', { align: 'middle' });
          const size = Math.min(span * .8, 300) * [1, .71, .49][step]!;
          box(svg, middle - size / 2, 205, size, 37, ['台'], 'reference');
          if (step < 2) box(svg, middle - size * .32, step === 0 ? 150 : 162, size * .64,
            step === 0 ? 53 : 41, ['胴体'], 'value');
          if (step === 0) box(svg, middle - size * .19, 91, size * .38, 57, ['上'], 'heap');
          box(svg, x, 272, span, 49,
            ['残る部品', ['台・胴体・上', '台・胴体', '台'][step]!], 'accent');
          return;
        }
        if (kind === 'dither') {
          const cell = Math.min(span / 2 - 3, 116);
          const fraction = (value: number) => value - Math.floor(value);
          const thresholds = [0, 1, 2, 3].map((index) => {
            const px = index % 2 + .5, py = Math.floor(index / 2) + .5;
            // Core RP Random.hlsl の InterleavedGradientNoise。フレーム番号は0。
            return fraction(52.9829189 * fraction(.06711056 * px + .00583715 * py));
          });
          thresholds.forEach((threshold, index) => {
            const visible = (step === 1 && threshold <= .5) || (step === 2 && threshold >= .5);
            box(svg, middle - cell + (index % 2) * (cell + 3), 36 + Math.floor(index / 2) * 105,
              cell, 100, [threshold.toFixed(3), step === 0 ? 'しきい値' : visible ? '描く' : '空ける'],
              visible ? 'value' : 'neutral');
          });
          box(svg, x, 264, span, 56, [['画素ごとに比較', '値は小数第3位まで表示'],
            ['消える形 +0.5', '0.5 − しきい値'], ['出てくる形 −0.5', '−0.5 + しきい値']][step]!, 'accent');
          return;
        }
        const half = Math.min(span / 2, 196);
        const run = half * .67;
        box(svg, middle - half, 27, half * 2, 216, [], 'neutral');
        box(svg, middle - half, 240, half * 2, 39, ['光を返す面'], 'stack');
        arrow(svg, middle, 239, middle, 107, 'value');
        label(svg, middle, 88, '面の正面', { align: 'middle' });
        arrow(svg, middle - run, 240 - run * .78, middle, 239, 'reference');
        label(svg, middle - run + 4, 221 - run * .78, '目', { align: 'middle', tone: 'reference' });
        if (step >= 1) {
          const end = step === 2 ? half - 2 : run;
          arrow(svg, middle, 238, middle + end, 238 - end * .78, 'heap');
          label(svg, middle + end, 215 - end * .78, step === 2 ? '景色の色' : '読む向き', { align: 'end', tone: 'heap' });
        }
        label(svg, middle, 307, step === 2 ? 'この向きは箱の右面に当たる' : '箱の断面を横から見る', { align: 'middle' });
      },
    });
  },
} satisfies VizModule;
