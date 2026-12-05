import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const distance = {
  title: 'カメラから遠ざかる床の一点',
  notes: [
    '近い点では、今回描いた影をそのまま使います。動く箱が床に落とす影も、ここで読み取れます。',
    '境目の途中では、保存した通りやすさ0.25と、その場で求めた0.75を半分ずつ使い、0.50になります。',
    '距離の上限を越えた点では、動かない物から先に焼いた影が残ります。動く箱の影はここまで届きません。',
  ],
};

const probes = {
  title: '屋根の外から中へ動く球',
  notes: [
    '動かない床は、面ごとに割り当てた影の画像を読みます。屋根の下か外かで、読む値が変わります。',
    '外にいる球は、その位置の周りの測定点を使います。離れた屋根の下の点より、近くの明るい点が強く効きます。',
    '屋根の下へ移ると、近くの暗い点が強く効きます。同じ材質の球でも、直接光を通す割合が変わります。',
  ],
};

export default {
  title: '保存した影を読む',
  summary: 'カメラまでの距離で選ぶ影と、面や球の位置で選ぶ保存先を、断面で追います。',
  mount(el, ctx, props = {}) {
    const readingProbes = props.kind === 'probes';
    const example = readingProbes ? probes : distance;
    return mountPlayer(el, ctx, {
      title: example.title, summary: example.notes.join(' '), steps: () => example.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 320, example.notes[step]!);
        const x = 10, span = width - 20, middle = width / 2;
        if (readingProbes) {
          box(svg, middle, 38, span / 2, 39, ['屋根'], 'stack');
          box(svg, x, 220, span / 2, 42, ['明るい床'], 'heap');
          box(svg, middle, 220, span / 2, 42, ['影の床'], 'reference');
          const sphere = x + span * (step === 2 ? 0.75 : 0.25);
          const positions = [0.13, 0.39, 0.61, 0.87];
          positions.forEach((p, index) => {
            const sample = x + span * p;
            box(svg, sample - 14, 169, 28, 28, ['点'], index < 2 ? 'heap' : 'reference');
            if (step > 0 && (step === 1 ? index < 2 : index >= 2))
              arrow(svg, sample, 168, sphere, 143, index < 2 ? 'heap' : 'reference');
          });
          if (step > 0) box(svg, sphere - 19, 104, 38, 38, ['球'], 'value');
          else {
            arrow(svg, x + span * .25, 269, x + span * .25, 291, 'heap');
            arrow(svg, x + span * .75, 269, x + span * .75, 291, 'reference');
          }
          label(svg, middle, 306, step === 0 ? '面のUVで影の画像を読む' : '球の周りの点から影を混ぜる', { align: 'middle' });
          return;
        }

        label(svg, x + 1, 25, 'カメラ');
        arrow(svg, x + 56, 25, width - x, 25);
        label(svg, middle + 20, 49, '床までの距離', { align: 'middle' });
        const names = ['近く', '境目', '遠く'];
        names.forEach((name, index) =>
          box(svg, x + span * index / 3, 80, span / 3 - 2, 60, [name], step === index ? 'value' : 'neutral'));
        const point = x + span * (step + .5) / 3;
        arrow(svg, point, 144, point, 177, 'value');
        box(svg, x, 186, span, 55,
          ['直接光を通す割合', ['その場の影 0.75', '二つを半分ずつ 0.50', '保存した影 0.25'][step]!], 'value');
        arrow(svg, middle, 245, middle, 263, 'value');
        box(svg, x, 269, span, 48,
          [['光の影の強さ 0.8', '出力 0.80'], ['光の影の強さ 0.8', '出力 0.60'], ['光の影の強さ 0.8', '出力 0.40']][step]!, 'accent');
      },
    });
  },
} satisfies VizModule;
