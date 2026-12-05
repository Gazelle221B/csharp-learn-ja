import type { VizModule } from '../index';
import { palette } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { box, canvas, label } from '../_lib/svg';

const examples = {
  batcher: {
    title: '描く回数と準備の回数を分ける',
    notes: [
      '完成例と同じ、同じシェーダーを使う16個の物です。通常は、物を描くたびに材料の値を用意し、描画命令を出します。この図は1物につき1回描く例です。',
      'SRP Batcherでは、材料の値をGPU側へ保ち、同じシェーダーを続けて使う準備を軽くします。16個の物を描く命令は16回のままです。',
      '同じ形と同じ材料を使い、対応するシェーダーを選ぶと、GPUインスタンシングで16個の位置を一度に渡せます。この条件なら描く命令を1回にまとめられます。',
    ],
  },
  instancing: {
    title: '同じ形を16か所へ描く',
    notes: [
      '1〜16は同じメッシュと同じ材料です。違うのは置く位置です。',
      'GPUへ同じ形を一つと、1〜16それぞれの位置を渡します。材料が共有されていることも条件です。',
      '一つの命令の中で位置を切り替えて、16個の物を描きます。実際にまとまったかはFrame Debuggerで確かめます。',
      '16番だけ別の材料にすると、共有できる組が分かれます。同じ形でも、何でも一つにできるわけではありません。',
    ],
  },
  clipping: {
    title: '切り抜きと半透明の画素を比べる',
    notes: [
      '四つの画素が、透明度0、0.25、0.5、1を持っています。背景は市松模様です。',
      '切り抜きの境界を0.5にすると、0.5未満の画素を捨てます。残った画素は、半透明にはせず材料の色をそのまま描きます。',
      '半透明は透明度を割合として使います。0.25なら材料の色を25%、背景を75%混ぜます。',
    ],
  },
};

export default {
  title: '描画命令と材料の準備',
  summary: '完成例と同じ16個の物を描く命令を並べ、準備を減らす処理と命令をまとめる処理を比較します。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? props.kind as keyof typeof examples : 'batcher';
    const example = examples[kind];
    return mountPlayer(el, ctx, {
      title: example.title, summary: example.notes.join(' '), steps: () => example.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, kind === 'clipping' ? 390 : 420, example.notes[step]!);
        const middle = width / 2, left = 14, span = width - 28;
        if (kind === 'clipping') {
          const cell = Math.min(span / 4 - 7, 88), gap = (span - 4 * cell) / 3;
          const alpha = [0, 0.25, 0.5, 1];
          label(svg, middle, 23, ['元の透明度', '切り抜きの境界 0.5', '色を混ぜる割合'][step]!, { align: 'middle', bold: true });
          alpha.forEach((value, index) => {
            const x = left + index * (cell + gap);
            for (let row = 0; row < 4; row++) {
              for (let column = 0; column < 2; column++) {
                const rect = document.createElementNS(svg.namespaceURI, 'rect');
                rect.setAttribute('x', String(x + column * cell / 2));
                rect.setAttribute('y', String(62 + row * 30));
                rect.setAttribute('width', String(cell / 2));
                rect.setAttribute('height', '30');
                rect.setAttribute('fill', (row + column) % 2 ? 'var(--viz-surface)' : palette.neutral);
                rect.setAttribute('fill-opacity', (row + column) % 2 ? '1' : '0.3');
                svg.append(rect);
              }
            }
            const amount = step === 0 ? 0 : step === 1 ? Number(value >= 0.5) : value;
            const color = document.createElementNS(svg.namespaceURI, 'rect');
            color.setAttribute('x', String(x));
            color.setAttribute('y', '62');
            color.setAttribute('width', String(cell));
            color.setAttribute('height', '120');
            color.setAttribute('fill', palette.value);
            color.setAttribute('fill-opacity', String(amount));
            svg.append(color);
            label(svg, x + cell / 2, 207, String(value), { align: 'middle', bold: true });
            label(svg, x + cell / 2, 238, step === 0 ? 'α' : step === 1 ? value < 0.5 ? '捨てる' : '残す' : `${value * 100}%`, { align: 'middle', size: 12 });
          });
          box(svg, left, 281, span, 73, step === 1 ? ['α < 0.5 の画素を捨てる', '境界ちょうどの0.5は残す'] : step === 2 ? ['色 × α + 背景 × (1−α)', '背景と材料の色を混ぜる'] : ['左から右へ透明度が増える', '背景の市松模様を目印にする'], step === 1 ? 'warning' : 'reference');
          return;
        }
        for (let index = 0; index < 16; index++) {
          const x = left + (index % 4) * span / 4 + 3;
          const y = 43 + Math.floor(index / 4) * 29;
          box(svg, x, y, span / 4 - 6, 25, [String(index + 1)], kind === 'instancing' && step === 3 && index === 15 ? 'warning' : 'value');
        }
        label(svg, middle, 22, kind === 'batcher' ? ['通常の準備', 'SRP Batcher', 'GPUインスタンシング'][step]! : '同じ形を4行 × 4列へ置く', { align: 'middle', bold: true });
        if (kind === 'batcher') {
          const grouped = step === 2;
          label(svg, middle, 176, grouped ? '位置を16個分並べる' : '物ごとの描画命令', { align: 'middle', size: 12 });
          if (grouped) {
            box(svg, left, 204, span, 64, ['同じメッシュと材料', '位置 1〜16'], 'value');
            box(svg, left, 289, span, 48, ['16個を描く命令 × 1'], 'accent');
          } else {
            for (let index = 0; index < 3; index++) {
              const y = 199 + index * 47;
              const half = (span - 10) / 2;
              const number = index === 2 ? '…16' : String(index + 1);
              box(svg, left, y, half, 37, [step === 0 ? '材料を準備' : index === 0 ? '値を保持' : '保持した値'], step === 0 ? 'heap' : 'value');
              box(svg, left + half + 10, y, half, 37, [`${number} を描く`], 'reference');
            }
          }
          label(svg, middle, 377, grouped ? '描画命令 1回' : '描画命令 16回', { align: 'middle', bold: true });
          label(svg, middle, 406, step === 1 ? '軽くなるのはCPU側の準備' : grouped ? 'まとめる条件がそろった場合' : '物ごとに準備して描く', { align: 'middle', size: 12 });
          return;
        }
        if (step < 3) {
          box(svg, left, 185, span, 56, [step === 0 ? '共有するメッシュと材料' : 'メッシュ × 1、材料 × 1'], 'value');
          box(svg, left, 263, span, 49, ['位置 1 / 2 / … / 16'], step > 0 ? 'reference' : 'neutral');
          box(svg, left, 336, span, 57, [step === 2 ? '一つの命令で16個を描く' : '形を共有して位置を並べる'], step === 2 ? 'accent' : 'neutral');
        } else {
          box(svg, left, 186, span, 67, ['組1　1〜15', '同じ材料 → 一つの命令'], 'value');
          box(svg, left, 274, span, 67, ['組2　16', '別の材料 → 別の命令'], 'warning');
          label(svg, middle, 391, '描画命令は少なくとも2回', { align: 'middle', bold: true });
        }
      },
    });
  },
} satisfies VizModule;
