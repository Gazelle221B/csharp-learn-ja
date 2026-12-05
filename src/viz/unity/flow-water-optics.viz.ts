import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import { palette } from '../_lib/palette';

const examples = {
  depth: {
    title: 'カメラからの二つの長さを引く',
    notes: ['カメラから水面までは5です。画面の同じ位置の奥を調べます。', '背景まで9なら、9−5=4だけ水の中を通ります。', '背景まで13なら、13−5=8だけ水の中を通ります。'],
  },
  fog: {
    title: '水中の長さで背景の残る量を変える',
    notes: ['密度0.25、長さ0。2の0乗は1なので背景を全部使います。', '長さ4。2の−1乗は0.5なので背景と水の色が半分ずつです。', '長さ8。2の−2乗は0.25なので背景が四分の一残ります。'],
  },
  blend: {
    title: '背景の色は一回だけ混ぜる',
    notes: ['水面の割合0。水中の色が全部見えます。', '水面の割合0.25。水中の色を0.75倍し、水面の光を足します。', '水面の割合0.5。水中の色を0.5倍します。最後の出力のαは1です。'],
  },
  refraction: {
    title: '時間で変わる傾きから背景のずれを作る',
    notes: ['時刻0。傾きXは0。背景の横ずれも0です。', '時刻0.25。傾きXは0.4。強さ0.25、奥行き5なのでUVは0.02ずれます。', '時刻0.5。傾きXは0。背景は元の場所へ戻ります。', '時刻0.75。傾きXは−0.4。UVは−0.02ずれます。', '時刻1。傾きXは0。一周して最初と同じ位置です。'],
  },
  foreground: {
    title: '浅瀬と手前の物体ではずれを抑える',
    notes: ['最初のずれ先で水中の長さが2。0〜1へ収めた値は1です。', 'ずれ先の水中の長さが0.5。ずれも半分にします。', 'ずれ先が水面より手前の−1。ずれを0にして元の背景を読み直します。'],
  },
  texel: {
    title: '背景の画素の中央を選ぶ',
    notes: ['幅100、高さ50の画像でUV=(0.501, 0.499)を読みます。', '画素の位置は(50.1, 24.95)。小数を落として(50, 24)を選びます。', '中央へ0.5を足し、寸法で割ります。UV=(0.505, 0.49)です。'],
  },
};

function rect(svg: SVGSVGElement, x: number, y: number, width: number, height: number, fill: string) {
  const node = document.createElementNS(svg.namespaceURI, 'rect');
  for (const [key, value] of Object.entries({ x, y, width, height, fill })) node.setAttribute(key, String(value));
  svg.append(node);
}

export default {
  title: '水の奥行き・霧・屈折を数で追う',
  summary: '水面と背景までの長さの差、背景が残る割合、傾きから作るUVのずれを順に確かめます。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? props.kind as keyof typeof examples : 'depth';
    const example = examples[kind];
    return mountPlayer(el, ctx, {
      title: example.title, summary: example.notes.join(' '), steps: () => example.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 440, example.notes[step]!);
        const left = 20, available = width - 40;
        const center = width / 2;
        if (kind === 'depth') {
          const depth = [5, 9, 13][step]!;
          const unit = 260 / 13;
          box(svg, center - 52, 16, 104, 48, ['カメラ'], 'reference');
          rect(svg, left, 70 + 5 * unit, available, (depth - 5) * unit + 5, palette.accent);
          label(svg, center, 70 + 5 * unit - 18, '水面まで5', { align: 'middle', bold: true });
          arrow(svg, center, 72, center, 70 + depth * unit, 'warning');
          box(svg, center - 58, 70 + depth * unit, 116, 42, [step === 0 ? '水面' : `背景まで${depth}`], 'value');
          label(svg, center, 405, `${depth} − 5 = ${depth - 5}`, { align: 'middle', bold: true });
          return;
        }
        if (kind === 'fog' || kind === 'blend') {
          const amount = kind === 'fog' ? [1, 0.5, 0.25][step]! : [1, 0.75, 0.5][step]!;
          for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) {
            const rgb = (x + y) % 2 ? [0.8, 0.6, 0.2] : [0.4, 0.3, 0.1];
            const fog = kind === 'fog' ? [0.1, 0.3, 0.5] : [0, 0, 0];
            const color = rgb.map((n, i) => Math.round(255 * (n * amount + fog[i]! * (1 - amount))));
            rect(svg, left + x * available / 6, 45 + y * 42, available / 6 + 0.5, 42.5, `rgb(${color.join(',')})`);
          }
          label(svg, center, 18, kind === 'fog' ? `水中の長さ ${[0, 4, 8][step]}` : `水中の色の割合 ${amount}`, { align: 'middle', bold: true });
          box(svg, left, 320, available, 58, [`背景を使う量 ${amount}`, kind === 'fog' ? `2 ^ (${-[0, 1, 2][step]!}) = ${amount}` : `1 − ${[0, 0.25, 0.5][step]} = ${amount}`], 'value');
          label(svg, center, 409, kind === 'fog' ? '密度は0.25で固定' : '水面の光はこの上へ足す', { align: 'middle' });
          return;
        }
        if (kind === 'texel') {
          const unit = Math.min(available / 4, 64);
          const x0 = center - unit * 1.5, y0 = 60;
          for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) {
            box(svg, x0 + x * unit, y0 + y * unit, unit, unit, [], x === 1 && y === 1 ? 'accent' : 'neutral');
          }
          const x = x0 + unit * (step === 2 ? 1.5 : 1.1);
          const y = y0 + unit * (step === 2 ? 1.5 : 1.95);
          box(svg, x - 5, y - 5, 10, 10, [], 'warning');
          label(svg, center, 300, ['UV (0.501, 0.499)', '画素番号 (50, 24)', '中央UV (0.505, 0.49)'][step]!, { align: 'middle', bold: true });
          label(svg, center, 340, '一マスが一画素', { align: 'middle' });
          label(svg, center, 390, '境目で手前の色が混ざるのを抑える', { align: 'middle', size: 12 });
          return;
        }
        const time = step * 0.25;
        const normal = kind === 'foreground' ? 0.4 : Math.sin(time * Math.PI * 2) * 0.4;
        const depth = kind === 'foreground' ? [2, 0.5, -1][step]! : 2;
        const scale = Math.min(1, Math.max(0, depth));
        const offset = normal * 0.25 / 5 * scale;
        const unit = available / 10;
        for (let x = 0; x < 10; x++) for (let y = 0; y < 5; y++)
          rect(svg, left + x * unit, 65 + y * 40, unit, 40, (x + y) % 2 ? palette.value : palette.neutral);
        const sampleX = center + offset * available * 8;
        arrow(svg, center, 45, sampleX, 165, 'warning');
        box(svg, sampleX - 6, 159, 12, 12, [], 'warning');
        label(svg, center, 18, kind === 'foreground' ? `水中の長さ ${depth}` : `時刻 ${time.toFixed(2)}`, { align: 'middle', bold: true });
        label(svg, center, 305, `傾きX ${normal.toFixed(2)}`, { align: 'middle' });
        label(svg, center, 345, `UVのずれ ${offset.toFixed(3)}`, { align: 'middle', bold: true });
        label(svg, center, 389, kind === 'foreground' ? `浅瀬の倍率 ${scale}` : '矢印の横ずれは8倍で表示', { align: 'middle', size: 12 });
      },
    });
  },
} satisfies VizModule;
