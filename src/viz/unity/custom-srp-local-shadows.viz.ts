import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const atlasNotes = [
  '最初の点光源は、右・左・上・下・前・後ろの六区画を続けて予約します。',
  '次のスポットライトは一区画です。合計七区画なので4×4に分け、1024÷4で一区画は256画素四方です。',
  'さらに点光源を一つ入れると十三区画です。残り三つには、六区画必要な次の点光源が入りません。',
];
const directions = ['+X', '−X', '+Y', '−Y', '+Z', '−Z'];
const faceNotes = directions.map((direction, i) =>
  `面${i}は${direction}向きです。光源からこの向きへ影を描き、対応する区画へ保存します。六枚で周囲を覆います。`);
const perspectiveNotes = [
  '横から見ると、光源から横に1、前へ2進んだ点Aは円すいの中にあります。',
  '点Bは横に2、前へ4です。横幅も距離も2倍なので、Aと同じ光の筋に並びます。',
  '90度の投影では横の座標をwで割ります。Aは1÷2、Bは2÷4で同じ0.5です。深さは別に比較します。',
];

export default {
  title: '近くの光の影を六方向と区画で追う',
  summary: '点光源の六枚、16区画の割り当て、遠近による読み取り位置を切り替えて確かめます。',
  mount(el, ctx, props = {}) {
    const kind = props.kind ?? 'atlas';
    const notes = kind === 'faces' ? faceNotes : kind === 'perspective' ? perspectiveNotes : atlasNotes;
    return mountPlayer(el, ctx, {
      title: kind === 'faces' ? '点光源から六方向を見る' : kind === 'perspective' ? '同じ光の筋を同じ場所へ写す' : '16区画を順に予約する',
      summary: notes.join(' '),
      steps: () => notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 350, notes[step]!);
        if (kind === 'faces') {
          const size = Math.min(68, (width - 24) / 4);
          const left = (width - 4 * size) / 2;
          const positions = [[2, 1], [0, 1], [1, 0], [1, 2], [1, 1], [3, 1]];
          positions.forEach(([x, y], i) => {
            box(svg, left + x! * size, 33 + y! * size, size - 3, size - 3,
              [`${i} ${directions[i]}`], i === step ? 'accent' : 'neutral');
          });
          box(svg, 10, 278, width - 20, 57, ['一つの点光源', '六方向 → 連続する六区画'], 'value');
          return;
        }
        if (kind === 'perspective') {
          const left = 27;
          const span = width - 50;
          const lightY = 238;
          label(svg, left, lightY + 22, '光源');
          arrow(svg, left, lightY, left + span, 48, 'reference');
          const points = [[.45, 'A', '横1 / 前2'], [.9, 'B', '横2 / 前4']] as const;
          points.forEach(([t, name, detail], i) => {
            if (i > step) return;
            const x = left + span * t;
            const y = lightY - 190 * t;
            box(svg, x - 6, y - 6, 12, 12, [], 'accent');
            label(svg, x - 10, y + 25, name, { align: 'end' });
            label(svg, x, y - 26, detail, { align: i === 0 ? 'middle' : 'end', size: 12 });
          });
          box(svg, 10, 278, width - 20, 57, step === 2
            ? ['横の読み取り位置', 'A 1÷2 = 0.5、B 2÷4 = 0.5']
            : ['光からの距離で横幅が広がる', '遠くの物ほど小さく写る'], 'value');
          return;
        }
        const size = 52;
        const left = (width - size * 4) / 2;
        const used = [6, 7, 13][step]!;
        for (let i = 0; i < 16; i++) {
          const tone = i < 6 ? 'accent' : i === 6 && i < used ? 'success' : i < used ? 'heap' : 'neutral';
          box(svg, left + i % 4 * size, 31 + Math.floor(i / 4) * size,
            size - 3, size - 3, [String(i)], tone);
        }
        label(svg, width / 2, 256, `${used} / 16 区画を使用`, { align: 'middle', bold: true });
        box(svg, 10, 278, width - 20, 57,
          step === 2 ? ['残り3区画', '次の点光源には6区画必要'] : ['1024画素四方のアトラス', '4×4区画、一区画256画素四方'], 'value');
      },
    });
  },
} satisfies VizModule;
