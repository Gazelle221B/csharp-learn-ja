import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const examples = {
  address: {
    title: '25セルずつの区画へ住所を分ける',
    notes: [
      '横10列、縦10行の盤を真上から見ます。一つの区画は5列×5行なので、全部で四つの区画です。各区画に住所のラベルを付けます。',
      '列6、行7のセルを選びます。整数の割り算で6÷5=1、7÷5=1となり、右上の区画(1,1)に入ります。',
      '区画の始まりは列5、行5です。そこからの位置は(6−5,7−5)=(1,2)になります。',
      '区画の横幅5を使い、区画内の配列番号は1+2×5=11です。盤全体の番号6+7×10=76とは別に保存します。',
    ],
  },
  refresh: {
    title: '境目の変更を隣の区画にも知らせる',
    notes: [
      '同じ10×10の盤で、列4、行2のセルを選びます。左下の区画の右端です。',
      'セルの色や高さを変えると、そのセルを持つ区画を更新待ちにします。まだメッシュを組み直しません。',
      '東のセルは列5、行2で、右の区画にあります。境目の橋は両方のセルの色と高さを使うため、隣の区画にも更新を知らせます。',
      'そのフレームの編集が終わった後、LateUpdateで更新待ちの区画だけ組み直します。同じ区画へ何回知らせても、一度にまとめられます。',
    ],
  },
  brush: {
    title: '中心から同じ歩数で届くセルを塗る',
    notes: [
      '真上から見た六角形の盤です。半径0のブラシは中心のセルだけを選びます。',
      '半径1なら、中心と隣の六セルです。中心から一歩で届く範囲なので、全部で7セルになります。',
      '半径2なら、二歩で届く外側の12セルも選びます。1+6+12=19セルです。',
      '行ごとに3、4、5、4、3セルを選びます。四角い範囲で切ると角の四セルまで塗るため、この行ごとの範囲を計算します。',
    ],
  },
  camera: {
    title: '棒の長さと首の角度で地図を見渡す',
    notes: [
      'カメラの親を三段にします。根元は地図の上を動き、Swivelは首を傾け、Stickはカメラを後ろへ離します。図は横から見た配置です。',
      'zoom=0ではStickのZは−250、首の角度は90度です。地図を広く真上から見ます。',
      'zoom=0.5なら距離は147.5、首は67.5度です。二つの端の間を同じ割合で進めます。',
      'zoom=1ではStickのZは−45、首の角度は45度です。地図へ近づき、地形の高さを斜めから確かめます。',
    ],
  },
};

function polygon(svg: SVGSVGElement, points: number[][], tone: Tone, active = false) {
  const node = document.createElementNS(svg.namespaceURI, 'polygon');
  node.setAttribute('points', points.map(point => point.join(',')).join(' '));
  node.setAttribute('fill', `color-mix(in srgb, ${palette[tone]} ${active ? 42 : 12}%, var(--viz-surface))`);
  node.setAttribute('stroke', palette[tone]);
  node.setAttribute('stroke-width', active ? '2.5' : '1');
  svg.append(node);
}

function hex(svg: SVGSVGElement, x: number, y: number, radius: number, tone: Tone, active = false) {
  polygon(svg, Array.from({ length: 6 }, (_, i) => {
    const angle = (i * 60 - 90) * Math.PI / 180;
    return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius];
  }), tone, active);
}

export default {
  title: '大きな盤を小さな区画へ分ける',
  summary: '5×5の区画、列6行7の区画内番号11、隣の区画への更新、半径2で19セルのブラシとカメラの親子関係を追います。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? props.kind as keyof typeof examples : 'address';
    const example = examples[kind];
    return mountPlayer(el, ctx, {
      title: example.title, summary: example.notes.join(' '), steps: () => example.notes,
      render(stage, step, width) {
        const isGrid = kind === 'address' || kind === 'refresh';
        const gridRadius = Math.min((width - 38) / (10.5 * Math.sqrt(3)), 15.5);
        const gridBottom = 70 + 14.5 * gridRadius;
        const svg = canvas(stage, width, isGrid ? gridBottom + 132 : 440, example.notes[step]!);
        const middle = width / 2;
        if (kind === 'camera') {
          const zoom = [0, 0, 0.5, 1][step]!;
          const distance = 250 + (45 - 250) * zoom;
          const angle = (90 + (45 - 90) * zoom) * Math.PI / 180;
          const scale = Math.min((width - 65) / 250, 0.8);
          const rootX = width - 42, rootY = 292;
          const cameraX = rootX - Math.cos(angle) * distance * scale;
          const cameraY = rootY - Math.sin(angle) * distance * scale;
          arrow(svg, rootX, rootY, rootX, rootY - 250 * scale, 'neutral');
          if (zoom > 0) label(svg, rootX - 8, rootY - 250 * scale, 'zoom=0', { align: 'end', size: 12 });
          arrow(svg, 20, rootY, width - 15, rootY, 'neutral');
          label(svg, 20, rootY + 23, '地図 / XZ平面', { size: 12 });
          arrow(svg, rootX, rootY, cameraX, cameraY, 'reference');
          box(svg, cameraX - 25, cameraY - 18, 50, 36, ['撮影'], 'reference');
          label(svg, rootX, rootY + 23, '根元', { align: 'middle', size: 12 });
          label(svg, middle, 24, `zoom = ${zoom}`, { align: 'middle', bold: true });
          label(svg, middle, 62, `距離 ${distance} / 首 ${90 + (45 - 90) * zoom}度`, { align: 'middle', size: 13 });
          box(svg, 12, 345, width - 24, 76, step === 0
            ? ['根元 → 首 → 棒 → カメラ', '親の移動と回転が子へ伝わる']
            : [`Stick Z = −${distance}`, `首 = 90 + (45−90) × ${zoom}`], 'value');
          return;
        }
        if (kind === 'brush') {
          const radius = [0, 1, 2, 2][step]!;
          const size = Math.min((width - 40) / 8.7, 31);
          for (let z = -2; z <= 2; z++) {
            for (let x = -2; x <= 2; x++) {
              if (Math.abs(x + z) > 2) continue;
              const selected = Math.max(Math.abs(x), Math.abs(z), Math.abs(x + z)) <= radius;
              const px = middle + (x + z * 0.5) * size * Math.sqrt(3);
              const py = 188 - z * size * 1.5;
              hex(svg, px, py, size, selected ? 'value' : 'neutral', selected);
              if (x === 0 && z === 0) label(svg, px, py, '中心', { align: 'middle', size: 12, bold: true });
            }
          }
          label(svg, middle, 24, `半径${radius} / ${1 + 3 * radius * (radius + 1)}セル`, { align: 'middle', bold: true });
          box(svg, 12, 345, width - 24, 76, step === 3
            ? ['上から 3 + 4 + 5 + 4 + 3', '合計19セルを編集する']
            : [`中心から${radius}歩で届く範囲`, `1 + 3 × ${radius} × (${radius}+1) = ${1 + 3 * radius * (radius + 1)}`], 'value');
          return;
        }
        const size = gridRadius;
        const left = middle - 4.75 * size * Math.sqrt(3), bottom = gridBottom;
        const target = kind === 'refresh' ? [4, 2] : [6, 7];
        const position = (x: number, z: number) => [left + (x + (z % 2) * 0.5) * size * Math.sqrt(3), bottom - z * size * 1.5];
        for (let z = 0; z < 10; z++) {
          for (let x = 0; x < 10; x++) {
            const chunkX = Math.floor(x / 5), chunkZ = Math.floor(z / 5);
            const isTarget = x === target[0] && z === target[1];
            const waiting = kind === 'refresh' && ((step >= 1 && chunkX === 0 && chunkZ === 0) || (step >= 2 && chunkX === 1 && chunkZ === 0));
            const tones: Tone[] = ['value', 'reference', 'heap', 'stack'];
            const [px, py] = position(x, z);
            hex(svg, px!, py!, size - 0.8, isTarget ? 'value' : tones[chunkX + chunkZ * 2]!, isTarget || waiting);
          }
        }
        for (const z of [0, 5]) {
          for (const x of [0, 5]) {
            const [px, py] = position(x + 2, z + 2);
            label(svg, px!, py!, `(${x / 5},${z / 5})`, { align: 'middle', size: 12, bold: true });
          }
        }
        const [tx, ty] = position(target[0]!, target[1]!);
        arrow(svg, tx!, ty! - 44, tx!, ty! - size, 'value');
        label(svg, middle, 24, kind === 'refresh' ? '変更するセル / 列4・行2' : '選んだセル / 列6・行7', { align: 'middle', size: 13, bold: true });
        box(svg, 12, bottom + 37, width - 24, 76, kind === 'address'
          ? [['横10 × 縦10 = 100セル', '5×5の区画が四つ'], ['区画 X=6÷5=1 / Z=7÷5=1', '区画番号 1+1×2 = 3'], ['区画内 X=6−5=1', '区画内 Z=7−5=2'], ['区画内番号 1+2×5 = 11', '盤全体の番号 6+7×10 = 76']][step]!
          : [['自身の区画は (0,0)', '東隣のセルは区画 (1,0)'], ['自身 (0,0) を更新待ちへ', 'Refresh → enabled=true'], ['隣の (1,0) も更新待ちへ', '橋の両端の高さと色が変わる'], ['LateUpdate → 組み直す', '更新後 enabled=false']][step]!, 'value');
      },
    });
  },
} satisfies VizModule;
