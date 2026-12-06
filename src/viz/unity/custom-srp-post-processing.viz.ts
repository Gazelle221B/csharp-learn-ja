import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas } from '../_lib/svg';

const pyramidNotes = [
  '幅256の完成画像を半分の128へ縮め、明るい所を取り出します。高さも半分です。',
  '幅64、32へ進みます。横に混ぜてから縦に混ぜ、各段のぼかした画像を残します。',
  '幅32から64へ戻して足します。元の256の画像へ強さを掛けて足すと、輪郭と広い光が一緒に見えます。128は取り出すための画像です。',
];
const blurNotes = [
  '一つの明るい画素を、横の近くの画素へ分けて混ぜます。点が横へ広がります。',
  '横に混ぜ終えた画像を、今度は縦へ混ぜます。二回に分けて二方向へ広げます。',
  '中心を最も強く、離れた所を弱く混ぜます。縦の五回の読み取りでも、隣同士を混ぜる機能で九点ぶんを得ます。',
];
const frameNotes = [
  '影を準備した後、不透明な物、空、半透明な物を同じカメラの画像へ描きます。',
  '描き終えた画像を読み、別の画像に明るい部分とぼかしの結果を書きます。元画像を読みながら同じ画像へは書きません。',
  '元画像とぼかした光を合成して画面へ渡します。次のカメラでは、そのカメラ自身の画像を使って同じ手順を進めます。',
];

export default {
  title: '一枚を描いた後で光をにじませる',
  summary: 'カメラごとの順番、半分ずつの画像、横と縦のぼかしを追います。',
  mount(el, ctx, props = {}) {
    const kind = props.kind ?? 'pyramid';
    const notes = kind === 'blur' ? blurNotes : kind === 'frame' ? frameNotes : pyramidNotes;
    return mountPlayer(el, ctx, {
      title: kind === 'blur' ? '横と縦を一回ずつ混ぜる' : kind === 'frame' ? 'カメラの一枚を仕上げる順番' : '小さい画像で広いにじみを作る',
      summary: notes.join(' '),
      steps: () => notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 350, notes[step]!);
        if (kind === 'frame') {
          const lines = [
            ['影 → 不透明 → 空 → 半透明', 'カメラの元画像へ描く'],
            ['明るい所 → 横 → 縦', '別の画像へ順に書く'],
            ['小さい画像を足して戻す', '元画像に光を足し、画面へ'],
          ];
          lines.forEach((text, i) => {
            box(svg, 10, 26 + i * 97, width - 20, 68, text, i === step ? 'accent' : 'neutral');
            if (i < 2) arrow(svg, width / 2, 97 + i * 97, width / 2, 118 + i * 97, 'reference');
          });
          return;
        }
        if (kind === 'blur') {
          const size = Math.min(25, (width - 25) / 9);
          const left = (width - 9 * size) / 2;
          const weights = [.01621622, .05405405, .12162162, .19459459, .22702703, .19459459, .12162162, .05405405, .01621622];
          for (let y = 0; y < 9; y++) {
            for (let x = 0; x < 9; x++) {
              const active = step === 0 ? y === 4 : true;
              const color = active ? weights[x]! * (step === 0 ? 1 : weights[y]!) : 0;
              box(svg, left + x * size, 27 + y * size, size - 2, size - 2, [], color > .025 ? 'accent' : color > 0 ? 'value' : 'neutral');
            }
          }
          box(svg, 10, 278, width - 20, 57, ['横は9回、縦は5回読む', '中心の重みは約0.227'], 'value');
          return;
        }
        const sizes = [128, 64, 32];
        sizes.forEach((size, i) => {
          const span = (width - 52) * size / 128;
          box(svg, (width - span) / 2, 25 + i * 77, span, 55,
            [`幅${size}`], (step > 0 || i === 0) ? 'accent' : 'neutral');
          if (step < 2 && i < 2) arrow(svg, width / 2, 83 + i * 77, width / 2, 99 + i * 77, 'reference');
          if (step === 2 && i === 2) arrow(svg, width - 19, 229, width - 19, 126, 'reference');
        });
        box(svg, 10, 278, width - 20, 57, step === 2
          ? ['幅32 → 幅64 → 元の幅256', '幅128は明るい所を取り出す専用']
          : ['幅も高さも半分ずつ', '画素の数は一段ごとに四分の一'], 'value');
      },
    });
  },
} satisfies VizModule;
