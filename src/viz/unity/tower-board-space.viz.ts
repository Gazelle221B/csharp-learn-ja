import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import type { Tone } from '../_lib/palette';

const examples = {
  overview: {
    title: '一つの盤面に機能を重ねる',
    notes: ['第1回では、中央の目的地へ向かう道を、すべてのマスに記録します。', '第2回では、出現地点から敵を出し、記録した道の境目をたどらせます。', '第3回では、道をふさぐ塔を置きます。塔は射程内の敵を追い、レーザーで体力を減らします。'],
  },
  coordinates: {
    title: '列・行・配列の番号を重ねる',
    notes: ['幅5・高さ5の盤面です。下の行から0、1、2、3、4と番号を付けます。', '列2・行1の番号は1×5+2=7。一つ北の番号は7+5=12です。', '盤面を原点の周りへ置くため、列と行から2を引きます。番号7の位置はX=0、Z=−1です。'],
  },
  'breadth-first': {
    title: '目的地から一歩ずつ道を広げる',
    notes: ['目的地は中央の番号12。残りの歩数を0にし、ほかはまだ未発見にします。', '隣り合う四つのマスを距離1にします。矢印は距離0の目的地を指します。', '距離1のマスを先に調べ終えると、距離2のマスがそろいます。', '同じ順で距離3へ広げます。すでに距離が付いたマスは上書きしません。', '角まで到着しました。敵は距離4→3→2→1→0と、小さい番号のほうへ進みます。'],
  },
  rollback: {
    title: '閉じ込める壁を元に戻す',
    notes: ['目的地は番号12。番号1だけが壁でも、左下の番号0には番号5を通る道が残ります。', '番号5も壁にすると、番号0の北と東が両方ふさがります。番号0へ探索が届きません。', 'この変更を取り消し、番号5を空きマスへ戻します。探索をやり直すと、番号0からの道も戻ります。'],
  },
};

function paths(walls: Set<number>) {
  const distance = Array<number>(25).fill(Infinity);
  const next = Array<number>(25).fill(-1);
  const queue = [12];
  distance[12] = 0;
  for (let head = 0; head < queue.length; head++) {
    const index = queue[head]!;
    const x = index % 5, y = Math.floor(index / 5);
    const neighbors = (x + y) % 2 === 1
      ? [[x, y + 1], [x, y - 1], [x + 1, y], [x - 1, y]]
      : [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]];
    for (const [nx, ny] of neighbors) {
      if (nx! < 0 || nx! >= 5 || ny! < 0 || ny! >= 5) continue;
      const neighbor = ny! * 5 + nx!;
      if (distance[neighbor] !== Infinity) continue;
      distance[neighbor] = distance[index]! + 1;
      next[neighbor] = index;
      if (!walls.has(neighbor)) queue.push(neighbor);
    }
  }
  return { distance, next };
}

export default {
  title: 'Tower Defense の盤面と道',
  summary: '5×5の盤面で、番号と位置、目的地から広がる距離、道を閉じる壁の取り消しを追います。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? props.kind as keyof typeof examples : 'breadth-first';
    const example = examples[kind];
    return mountPlayer(el, ctx, {
      title: example.title,
      summary: example.notes.join(' '),
      steps: () => example.notes,
      render(stage, step, width) {
        const cell = Math.min((width - 20) / 5, 76);
        const left = (width - cell * 5) / 2;
        const top = 35;
        const height = top + 5 * cell + 75;
        const svg = canvas(stage, width, height, example.notes[step]!);
        const walls = new Set(kind === 'rollback' ? step === 1 ? [1, 5] : [1]
          : kind === 'overview' && step === 2 ? [8] : []);
        const { distance, next } = paths(walls);
        const point = (index: number): [number, number] => [
          left + (index % 5 + 0.5) * cell,
          top + (4.5 - Math.floor(index / 5)) * cell,
        ];
        label(svg, width / 2, 15, kind === 'coordinates' ? '北（行が1増える）' : '目的地から逆向きに調べる', { align: 'middle', bold: true });
        for (let index = 0; index < 25; index++) {
          const [x, y] = point(index);
          const visible = kind !== 'breadth-first' || distance[index]! <= step;
          let lines = [visible ? String(distance[index]) : '·'];
          let tone: Tone = index === 12 ? 'success' : visible ? 'reference' : 'neutral';
          if (kind === 'coordinates') {
            lines = step === 0 ? [String(index)] : [String(index), `(${index % 5},${Math.floor(index / 5)})`];
            tone = index === 7 ? 'value' : index === 12 && step > 0 ? 'reference' : 'neutral';
          } else if (walls.has(index) && kind !== 'overview') {
            lines = ['壁', String(index)];
            tone = 'warning';
          } else if (kind === 'rollback' && distance[index] === Infinity) {
            lines = ['未発見', String(index)];
            tone = 'warning';
          } else if (index === 12) {
            lines = ['目的地', '0'];
          } else if (kind === 'overview') {
            lines = index === 0 && step > 0 ? ['出現'] : index === 8 && step === 2 ? ['塔'] : [''];
            if (index === 0 && step > 0) tone = 'heap';
            if (index === 8 && step === 2) tone = 'accent';
          }
          box(svg, x - cell / 2 + 2, y - cell / 2 + 2, cell - 4, cell - 4, lines, tone);
          if (kind === 'coordinates' || !visible || !Number.isFinite(distance[index]) || walls.has(index) || index === 12) continue;
          if (kind === 'overview' && ((index === 0 && step > 0) || (index === 8 && step === 2))) continue;
          const [nx, ny] = point(next[index]!);
          const dx = Math.sign(nx - x), dy = Math.sign(ny - y);
          arrow(svg, x + dx * cell * 0.13, y + dy * cell * 0.13, x + dx * cell * 0.36, y + dy * cell * 0.36, 'reference');
        }
        const footer = kind === 'coordinates'
          ? ['番号 = 行 × 5 + 列', '番号7の北は番号12', '番号7 → (X,Z) = (0,−1)'][step]!
          : kind === 'rollback' ? ['壁1を通り抜けずに回り道', '番号0へ届かない → 変更を却下', '空きマス5 → 道が復活'][step]!
            : kind === 'overview' ? ['第1回　盤面と経路', '第2回　道をたどる敵', '第3回　敵を狙う塔'][step]!
              : `距離 ${step} まで発見`;
        label(svg, width / 2, height - 40, footer, { align: 'middle', bold: true });
        label(svg, width / 2, height - 17, kind === 'coordinates' ? '1マスの幅 = 1' : '上下左右へ移動・斜めは通らない', { align: 'middle', size: 12 });
      },
    });
  },
} satisfies VizModule;
