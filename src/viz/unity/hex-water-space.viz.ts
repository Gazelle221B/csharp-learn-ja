import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import { dot, shape, type Point } from './hex-surface-shapes';

const inner = 10 * 0.866025404;
const waterEdge = inner * 0.6;
const waterBridge = inner * 2 * 0.4;
const shoreEdge = inner * (2 - 0.8);

const examples = {
  surface: {
    title: '水面の六角形を辺と角でつなぐ',
    notes: [
      '標高1、水位2のセルは水に沈みます。六角形の角までの距離を10の0.6倍にして、中心から辺まで三角形を張ります。水面Yは4.5です。',
      '東の辺はX≈5.196です。東の隣の西の辺はX≈12.124です。同じ高さの二つの辺を、長さ約6.928の四角形で結びます。',
      '南東のセルも水のとき、地面の色をつないだ時と同じように、三つのセルが出会う角に三角形を足します。',
      '正面と隣から同じ橋を重ねて作る必要はありません。東・北東・南東のうち、その方向を担当する側だけが辺の四角形を作ります。',
    ],
  },
  shore: {
    title: '水から陸へ進んだ割合で泡を描く',
    notes: [
      '東の隣は陸です。水側は外半径の0.6倍でX≈5.196、陸側は0.8倍の西の辺なのでX≈10.392です。',
      '岸に向いた辺では両端を四等分します。水のZは3、1.5、0、−1.5、−3です。陸のZは4、2、0、−2、−4です。',
      '対応する点をつなぎ、四枚の四角形を作ります。頂点は水側も陸側も水面Y=4.5に合わせます。陸の斜面が重なって水が隠れる所が岸です。',
      '岸へ進む割合をUVのVに渡します。水側0と陸側1の間では値が少しずつ変わるので、陸へ近づくほど泡を濃くできます。',
      '南東のセルも陸なら、角の三つ目の点はそのセルの陸側の角です。X≈8.660、Z=−7、V=1を使い、水面と陸の間に残る角を埋めます。',
    ],
  },
  waterfall: {
    title: '滝の下端を湖の水面まで引き上げる',
    notes: [
      '川の上流の標高は4で、川の表面はY=10.5です。下流の標高は1で、川の表面はY=1.5です。下流の湖の水面はY=4.5です。',
      '湖の面より下まで滝を伸ばすと、水を二枚重ねて描くことになります。湖の面から下にある長さは4.5−1.5=3です。',
      '滝の高さは10.5−1.5=9です。下の点から上の点へ3÷9=1/3進むと、水面と同じ高さになります。横の位置も同じ割合で移します。',
      'ずらした上下の点を結んだ線の上で切るので、滝は斜面に沿ったまま湖の水面まで届きます。左右両方の下端で同じ計算をします。',
    ],
  },
};

function drawSurface(svg: SVGSVGElement, width: number, step: number) {
  const scale = Math.min(12, (width - 38) / (4 * inner));
  function at(x: number, z: number): Point {
    return [width / 2 + (x - inner) * scale, 132 - z * scale];
  }
  function cell(x: number, z: number) {
    shape(svg, [at(x, z + 6), at(x + waterEdge, z + 3), at(x + waterEdge, z - 3),
      at(x, z - 6), at(x - waterEdge, z - 3), at(x - waterEdge, z + 3)], 'reference', 22);
    dot(svg, at(x, z), 'reference');
  }
  cell(0, 0);
  const near = waterEdge, far = waterEdge + waterBridge;
  shape(svg, [at(0, 0), at(near, 3), at(near, -3)], 'reference', 28);
  label(svg, at(0, 0)[0], 219, '元のセル', { align: 'middle', size: 12 });
  if (step >= 1) {
    cell(inner * 2, 0);
    shape(svg, [at(near, 3), at(far, 3), at(far, -3), at(near, -3)], 'value', 21);
    label(svg, at(inner, 0)[0], at(inner, 0)[1], '辺の橋', { align: 'middle', size: 12 });
    label(svg, at(inner * 2, 0)[0], 219, '東のセル', { align: 'middle', size: 12 });
  }
  if (step >= 2) {
    cell(inner, -15);
    shape(svg, [at(near, -3), at(far, -3), at(inner, -9)], 'heap', 35);
    label(svg, width / 2, at(inner, -15)[1] + 18, '南東のセル', { align: 'middle', size: 12 });
  }
  if (step === 3) arrow(svg, ...at(1.8, 1.7), ...at(waterEdge + 0.5, 1.7), 'value');
}

function drawShore(svg: SVGSVGElement, width: number, step: number) {
  function at(x: number, z: number): Point {
    return [28 + x / (2 * inner) * (width - 56), 156 - z * 22];
  }
  const waterZ = [3, 1.5, 0, -1.5, -3];
  const shoreZ = [4, 2, 0, -2, -4];
  shape(svg, [at(0, 0), at(waterEdge, 3), at(waterEdge, -3)], 'reference');
  shape(svg, [at(inner * 2, 0), at(shoreEdge, -4), at(shoreEdge, 4)], 'value');
  if (step >= 2) {
    for (let i = 0; i < 4; i++) {
      shape(svg, [at(waterEdge, waterZ[i]!), at(shoreEdge, shoreZ[i]!),
        at(shoreEdge, shoreZ[i + 1]!), at(waterEdge, waterZ[i + 1]!)], step >= 3 ? 'heap' : 'reference', 28);
    }
  }
  if (step >= 1) {
    waterZ.forEach(z => dot(svg, at(waterEdge, z), 'reference'));
    shoreZ.forEach(z => dot(svg, at(shoreEdge, z), 'value'));
  }
  if (step >= 3) {
    arrow(svg, ...at(waterEdge, 0.75), ...at(shoreEdge, 0.75), 'heap');
    label(svg, at(waterEdge, 0)[0] - 9, 173, 'V=0', { align: 'end', size: 12 });
    label(svg, at(shoreEdge, 0)[0] + 9, 173, 'V=1', { size: 12 });
  }
  if (step === 4) {
    const corner = at(inner, -7);
    shape(svg, [at(waterEdge, -3), at(shoreEdge, -4), corner], 'value', 30);
    dot(svg, corner, 'value');
    label(svg, corner[0], corner[1] + 18, '南東の陸の角', { align: 'middle', size: 12 });
  }
  label(svg, at(waterEdge, 0)[0] - 14, 269, '水の辺', { align: 'middle', size: 12 });
  label(svg, at(shoreEdge, 0)[0] + 18, 269, '陸の辺', { align: 'middle', size: 12 });
}

function drawWaterfall(svg: SVGSVGElement, width: number, step: number) {
  const y = (height: number) => 275 - height * 18;
  const top: Point = [width * 0.27, y(10.5)];
  const bottom: Point = [width * 0.76, y(1.5)];
  const lake: Point = [bottom[0] + (top[0] - bottom[0]) / 3, y(4.5)];
  shape(svg, [[lake[0], lake[1]], [width - 16, lake[1]], [width - 16, 293], [lake[0], 293]], 'reference', 15);
  shape(svg, [top, bottom], 'neutral');
  if (step < 2) shape(svg, [top, bottom], 'reference');
  else shape(svg, [top, lake], 'reference');
  dot(svg, top, 'reference');
  dot(svg, bottom, step < 2 ? 'reference' : 'neutral');
  label(svg, top[0], top[1] - 15, '上端 Y=10.5', { size: 12, align: 'middle' });
  label(svg, width - 18, bottom[1] + 17, '元の下端 Y=1.5', { size: 12, align: 'end' });
  label(svg, width - 18, lake[1] - 16, '湖 Y=4.5', { size: 12, align: 'end' });
  if (step >= 1) dot(svg, lake, 'heap');
  if (step === 2) arrow(svg, bottom[0] - 10, bottom[1] - 2, lake[0] - 10, lake[1] - 2, 'heap');
  if (step === 3) label(svg, lake[0] - 7, lake[1] - 13, '新しい下端', { size: 12, align: 'end' });
}

const views = {
  surface: {
    draw: drawSurface,
    captions: [
      ['水位2 > 標高1', '水面 (2−0.5)×3 = 4.5'],
      ['X≈5.196 → X≈12.124', '二つの水面の間を結ぶ'],
      ['三つの水面に共通する角', '三角形を一枚だけ足す'],
      ['東の橋は元のセルの担当', '東のセルからは作らない'],
    ],
  },
  shore: {
    draw: drawShore,
    captions: [
      ['水の辺 X≈5.196', '陸の辺 X≈10.392'],
      ['両端を四等分する', '水と陸に五つずつ点を置く'],
      ['岸に四角形を四枚', 'すべて水面 Y=4.5'],
      ['水側0 → 陸側1', '1に近い所ほど泡が濃い'],
      ['南東の陸の角 X≈8.660', 'Z=−7、V=1で三角形を閉じる'],
    ],
  },
  waterfall: {
    draw: drawWaterfall,
    captions: [
      ['上流 (4−0.5)×3 = 10.5', '下流 (1−0.5)×3 = 1.5'],
      ['下端は湖より3低い', '4.5−1.5 = 3'],
      ['滝の全体の高さは9', '下端から上端へ 3÷9 = 1/3'],
      ['Y=4.5まで引き上げる', '横の位置も同じ割合で移す'],
    ],
  },
};

export default {
  title: '湖の水面から岸と滝をつなぐ',
  summary: '水面の辺と角、岸に近づく割合、湖の表面に届く滝の下端を数で追います。',
  mount(el, ctx, props = {}) {
    const kind = props.kind === 'shore' || props.kind === 'waterfall' ? props.kind : 'surface';
    const example = examples[kind];
    const view = views[kind];
    return mountPlayer(el, ctx, {
      title: example.title, summary: example.notes.join(' '), steps: () => example.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 420, example.notes[step]!);
        label(svg, width / 2, 27, kind === 'waterfall' ? '横から / 川は左から右へ' : '真上から / ノイズを加える前',
          { align: 'middle', size: 12 });
        view.draw(svg, width, step);
        box(svg, 12, 350, width - 24, 56, view.captions[step]!, 'reference');
      },
    });
  },
} satisfies VizModule;
