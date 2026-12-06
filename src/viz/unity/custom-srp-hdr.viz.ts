import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const lessons = {
  range: {
    title: '1を超える値が残る場所を比べる',
    notes: [
      '面のシェーダーが0.5、1、4という三つの明るさを返します。まだ画像へ保存する前です。',
      '0〜1の画像へ保存すると、4は1になります。1と4の違いがここで消えます。',
      'HDRの画像には4が残ります。後のにじみや明るさの変換も、その値を使えます。',
    ],
  },
  fireflies: {
    title: '一つだけ強い点の重みを弱める',
    notes: [
      'Thresholdを0にした白黒の例です。五つの読み取り値が0、0、10、0、0なら、普通の平均は2です。',
      '各点に1÷(明るさ＋1)の重みを付けます。暗い四点の重みは1、明るさ10の一点は1÷11です。',
      '色と重みをそれぞれ合計して割ります。(10÷11)÷(4＋1÷11)は約0.222です。孤立した強い点の影響が減ります。',
    ],
  },
  scatter: {
    title: '足し算と混ぜ合わせを比べる',
    notes: [
      '同じ場所で、大きい段の値を0.8、小さい段を拡大した値を0.2とします。',
      '加算型では0.8＋0.2で1になります。段を戻すたびに光を足します。',
      '散乱型ではScatterを0.7として混ぜます。0.8×0.3＋0.2×0.7で0.38です。',
    ],
  },
  tone: {
    title: '明るさの違いを0〜1へ収める',
    notes: [
      'HDR画像の0.5、1、4を、通常の画面へそのまま渡すと、1と4は同じ上限へ達します。',
      'Reinhardでは、元の値を「元の値＋1」で割ります。0.5は約0.333、1は0.5、4は0.8です。',
      'すべて0〜1に収まり、4は1より明るいままです。暗い所も一律の倍率で押し下げずに残せます。',
    ],
  },
};

export default {
  title: '強い光を保存して散らし、画面へ収める',
  summary: 'HDRの保存範囲、孤立した点の重み、散乱の配分、Reinhardの数値を段階ごとに追います。',
  mount(el, ctx, props = {}) {
    const kind = String(props.kind ?? 'range');
    const lesson = lessons[kind as keyof typeof lessons] ?? lessons.range;
    return mountPlayer(el, ctx, {
      title: lesson.title,
      summary: lesson.notes.join(' '),
      steps: () => lesson.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 350, lesson.notes[step]!);
        if (kind === 'fireflies') {
          const size = Math.min(58, (width - 30) / 3);
          const left = (width - size * 3) / 2;
          const positions = [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]];
          positions.forEach(([x, y], i) => {
            box(svg, left + x! * size, 20 + y! * size, size - 4, size - 4,
              [i === 2 ? '10' : '0'], i === 2 ? 'accent' : 'neutral');
          });
          box(svg, 10, 220, width - 20, 51, step === 0
            ? ['同じ重みで五点を混ぜる', '10 ÷ 5 = 2']
            : ['明るい点を弱く混ぜる', '重み 1、1、1/11、1、1'], 'value');
          box(svg, 10, 285, width - 20, 51, step === 2
            ? ['重みの合計で割る', '(10/11) ÷ (45/11) ≈ 0.222']
            : ['中央と斜めの四点を読む', '後の横・縦のぼかしも続ける'], step === 2 ? 'success' : 'neutral');
          return;
        }
        if (kind === 'scatter') {
          const rows = [
            ['大きい段 0.8 / 小さい段 0.2', '同じ場所の明るさを読む'],
            ['加算型 0.8 ＋ 0.2 = 1', '各段の光を足して戻す'],
            ['散乱型 0.8×0.3＋0.2×0.7', '= 0.38、Scatterは0.7'],
          ];
          rows.forEach((lines, i) => {
            box(svg, 10, 20 + i * 105, width - 20, 75, lines, i === step ? 'accent' : 'neutral');
          });
          return;
        }
        const inputs = [0.5, 1, 4];
        const cellWidth = (width - 32) / 3;
        inputs.forEach((value, i) => {
          const x = 10 + i * (cellWidth + 6);
          box(svg, x, 26, cellWidth, 60, [String(value)], 'value');
          arrow(svg, x + cellWidth / 2, 93, x + cellWidth / 2, 122, 'reference');
          const wideRange = kind === 'range' && step !== 1;
          const output = kind === 'tone' && step > 0 ? value / (value + 1)
            : wideRange ? value : Math.min(value, 1);
          box(svg, x, 133, cellWidth, 60, [Number(output.toFixed(3)).toString()], step > 0 ? 'accent' : 'neutral');
          const barHeight = output / (wideRange ? 4 : 1) * 58;
          box(svg, x + 8, 268 - barHeight, cellWidth - 16, Math.max(3, barHeight), [], 'accent');
        });
        label(svg, width / 2, 301, kind === 'tone' && step > 0
          ? '出力 = 入力 ÷ (入力＋1)' : kind === 'range' && step === 0
            ? '画像へ保存する前、棒の上限は4' : kind === 'range' && step === 2
              ? 'HDR画像へ保存、棒の上限は4' : '0〜1の画像へ保存、棒の上限は1', { align: 'middle', bold: true, size: 13 });
      },
    });
  },
} satisfies VizModule;
