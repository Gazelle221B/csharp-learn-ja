import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import { dot, shape, type Point } from './hex-surface-shapes';

const examples = {
  weights: {
    title: '三つの成分を模様の配合に使う',
    notes: [
      '一つの三角形には最大三種類の地形が集まります。三つの角へ、第一の割合(1,0,0)、第二の割合(0,1,0)、第三の割合(0,0,1)を書きます。',
      '第一と第二の角の中間では、割合は(0.5,0.5,0)です。第一と第二の画像を半分ずつ混ぜ、第三の画像は加えません。',
      '三角形の重心では、割合は(1/3,1/3,1/3)です。三枚の画像から同じ位置を読み、一枚ずつ1/3を掛けて足します。',
      '一セルの中心に作る三角形は、三つの角とも(1,0,0)です。その三角形では第一の画像だけが使われます。',
    ],
    captions: [['R・G・Bへ三種類の割合を書く', 'どの点でも合計は1'], ['辺の中間 → (0.5,0.5,0)', '第一と第二を半分ずつ'], ['重心 → (1/3,1/3,1/3)', '三種類を同じ割合で混ぜる'], ['セルの中心 → (1,0,0)', '第一の画像だけを読む']],
  },
  indices: {
    title: '同じ割合でも、画像の番号を変えられる',
    notes: [
      '三つの地形番号を(0,2,4)として、一つの三角形の全頂点へ同じ組を書きます。Rは画像0、Gは画像2、Bは画像4に対応します。',
      '第一と第二の間では、画像0と画像2の色へ0.5ずつ掛けて足します。地形番号は各画像を選ぶために使い、選んだ後の色を混ぜます。',
      '三つの角が集まる中央では、画像0・2・4の色へそれぞれ1/3を掛けて足します。番号の組は三角形の中で変えません。',
      '隣の三角形が組(2,0,4)を使うなら、画像2の割合をR、画像0の割合をGへ入れます。同じ画像の割合をそろえると境目の見た目がつながります。',
    ],
    captions: [['番号の組は全頂点で(0,2,4)', 'R→0 / G→2 / B→4'], ['画像0×0.5 + 画像2×0.5', '番号は画像を選ぶために使う'], ['画像0・2・4を各1/3', '割合だけを面の中で変える'], ['隣では組の順が変わってもよい', '画像に対応する割合を合わせる']],
  },
  terraces: {
    title: '段々の頂点へ割合も一緒に渡す',
    notes: [
      '標高0と標高1の間を横から見ます。横方向は五区間に分け、割合は第一の(1,0,0)から第二の(0,1,0)へ進めます。',
      '一つ目の頂点は横へ1/5、高さへ1/3進みます。第一の割合は1−1/5=0.8、第二は1/5=0.2です。',
      '二つ目は横へ2/5、高さは同じ1/3です。割合は(0.6,0.4,0)となり、平らな段の上でも模様の混ざり方が進みます。',
      '三つ目は横へ3/5、高さへ2/3進みます。割合は(0.4,0.6,0)です。色の補間で使った横方向の進み方を、そのまま割合へ使います。',
    ],
    captions: [['横は五区間 / 高さは三段', '左右の地形番号の組を保つ'], ['横1/5・高さ1/3', '割合 (0.8,0.2,0)'], ['横2/5・高さ1/3', '割合 (0.6,0.4,0)'], ['横3/5・高さ2/3', '割合 (0.4,0.6,0)']],
  },
  projection: {
    title: '真上からの位置で画像を繰り返す',
    notes: [
      '地形の頂点のワールド座標を(25,10,50)とします。画像を読む二つの座標には、横のX=25と奥のZ=50を選びます。',
      'XとZへ0.02を掛けます。画像を読む位置は(0.5,1)です。50進むと画像一枚分の1になるので、同じ模様が50ごとに繰り返します。',
      '標高を変えて(25,16,50)にしても、読む位置は同じ(0.5,1)です。上から投影するため、Yは画像の座標に加えません。',
      'X方向に25進んだ(50,16,50)なら、読む位置は(1,1)です。繰り返し表示では(0,0)と同じ模様の位置へ戻ります。',
    ],
    captions: [['頂点 (25,10,50)', '画像用にはXとZを選ぶ'], ['(25,50) × 0.02 = (0.5,1)', '50進むと画像一枚分'], ['高さYを10から16へ変える', '読む位置は(0.5,1)のまま'], ['(50,50) × 0.02 = (1,1)', '画像の繰り返しで先頭へ戻る']],
  },
  array: {
    title: '同じ大きさの画像を番号で選ぶ',
    notes: [
      '五枚の画像は、どれも横64×縦64画素です。同じ大きさと形式にそろえ、一つのTexture2DArrayへまとめます。',
      '各画像には下から0・1・2・3・4の番号を付けます。地形番号2なら、二次元の座標と番号2を渡して三枚目を読みます。',
      '同じ位置(0.5,1)を、番号0・2・4の各画像から読みます。各層は一枚の画像として、それぞれ繰り返し表示できます。',
      '読み取った三色へ、頂点から受け取った割合を掛けて足します。画像の枚数と、一度に混ぜる最大三枚という数は別に決められます。',
    ],
    captions: [['五枚とも64×64画素', '大きさと形式をそろえる'], ['番号2 → 三枚目の画像', 'UVに層番号を添えて読む'], ['同じUVで層0・2・4を読む', '各層で画像を繰り返す'], ['三色へ割合を掛けて足す', '一つの三角形で最大三種類']],
  },
};

function triangle(svg: SVGSVGElement, width: number, step: number, indices: boolean) {
  const middle = width / 2;
  const corners: Point[] = [[middle, 75], [width - 28, 267], [28, 267]];
  shape(svg, corners, 'heap', 14);
  const names = step === 3 && !indices ? ['(1,0,0)', '(1,0,0)', '(1,0,0)']
    : indices ? step === 3 ? ['R → 画像2', 'G → 画像0', 'B → 画像4'] : ['R → 画像0', 'G → 画像2', 'B → 画像4'] : ['R (1,0,0)', 'G (0,1,0)', 'B (0,0,1)'];
  corners.forEach((point, index) => {
    dot(svg, point, index === 0 ? 'heap' : index === 1 ? 'reference' : 'value');
    label(svg, index === 0 ? middle : index === 1 ? width - 16 : 16,
      point[1] + (index === 0 ? -21 : 24), names[index]!, { size: 12, align: index === 0 ? 'middle' : index === 1 ? 'end' : 'start' });
  });
  if (step === 1) {
    const mid: Point = [(corners[0]![0] + corners[1]![0]) / 2, 171];
    dot(svg, mid, 'reference');
    label(svg, middle - 12, 160, '(0.5,0.5,0)', { size: 12, align: 'middle' });
    shape(svg, [[middle - 12, 170], mid], 'reference');
  }
  if (step >= 2 && (indices || step === 2)) {
    const center: Point = [middle, 203];
    corners.forEach(point => shape(svg, [point, center], 'neutral'));
    dot(svg, center, 'heap');
    label(svg, middle, 223, '(1/3,1/3,1/3)', { size: 12, align: 'middle' });
  }
  if (indices) label(svg, middle, 324,
    step === 3 ? '隣の組(2,0,4)では R→2、G→0' : '三頂点が同じ組 (0,2,4) を持つ', { size: 12, align: 'middle' });
  else label(svg, middle, 324, '三つの成分で画像を混ぜる割合を表す', { size: 12, align: 'middle' });
}

function drawTerraces(svg: SVGSVGElement, width: number, step: number) {
  const left = 25;
  const length = width - 50;
  const base = 276;
  const x = (value: number) => left + value * length;
  const y = (value: number) => base - value * 165;
  const points: Point[] = [[x(0), y(0)], [x(.2), y(1 / 3)], [x(.4), y(1 / 3)],
    [x(.6), y(2 / 3)], [x(.8), y(2 / 3)], [x(1), y(1)]];
  shape(svg, [...points, [x(1), base]], 'heap', 20);
  shape(svg, [[x(0), base + 20], [x(1), base + 20]], 'neutral');
  points.forEach((point, index) => {
    dot(svg, point, index === step ? 'reference' : 'value');
    label(svg, point[0], base + 41, `${index}/5`, { size: 12, align: 'middle' });
  });
  const selected = points[step]!;
  label(svg, width / 2, 46, '標高0 → 標高1の段々を横から見る', { size: 12, align: 'middle' });
  if (step > 0) {
    arrow(svg, selected[0], 89, selected[0], selected[1] - 10, 'reference');
    label(svg, width / 2, 72, `選んだ割合 (${(1 - step / 5).toFixed(1)},${(step / 5).toFixed(1)},0)`, { size: 12, align: 'middle' });
  }
}

function drawProjection(svg: SVGSVGElement, width: number, step: number) {
  const left = 32;
  const bottom = 290;
  const side = Math.min(width - 66, 202);
  shape(svg, [[left, bottom], [left + side, bottom], [left + side, bottom - side], [left, bottom - side]], 'heap', 15);
  shape(svg, [[left + side / 2, bottom], [left + side / 2, bottom - side]], 'neutral');
  shape(svg, [[left, bottom - side / 2], [left + side, bottom - side / 2]], 'neutral');
  arrow(svg, left, bottom, left + side + 18, bottom, 'neutral');
  arrow(svg, left, bottom, left, bottom - side - 20, 'neutral');
  label(svg, left + side + 18, bottom + 18, 'X', { size: 12, align: 'end' });
  label(svg, left - 9, bottom - side - 20, 'Z', { size: 12, align: 'end' });
  label(svg, left - 10, bottom + 17, '0', { size: 12, align: 'end' });
  const point: Point = [left + side * (step === 3 ? 1 : .5), bottom - side];
  dot(svg, point, 'reference');
  label(svg, width / 2, 45, step === 0 ? '真上から見る X=25 / Z=50' : step === 3 ? 'X=50 / Z=50 → UV(1,1)' : 'X=25 / Z=50 → UV(0.5,1)', { size: 12, align: 'middle' });
  label(svg, left + side, bottom + 18, '50', { size: 12, align: 'middle' });
  label(svg, left - 10, bottom - side, '50', { size: 12, align: 'end' });
  if (step === 2) {
    const ring = document.createElementNS(svg.namespaceURI, 'circle');
    ring.setAttribute('cx', String(point[0]));
    ring.setAttribute('cy', String(point[1]));
    ring.setAttribute('r', '9');
    ring.setAttribute('fill', 'none');
    ring.setAttribute('stroke', 'currentColor');
    svg.append(ring);
    label(svg, width / 2, point[1] + 56, 'Y=10とY=16がここに重なる', { size: 12, align: 'middle' });
  }
  label(svg, width / 2, 330, step === 2 ? '高さを変えても読む場所は同じ' : '一辺50 → 画像の一辺1', { size: 12, align: 'middle' });
}

function drawArray(svg: SVGSVGElement, width: number, step: number) {
  const panelWidth = Math.min(170, width - 95);
  const left = (width - panelWidth) / 2 - 22;
  for (let layer = 4; layer >= 0; layer--) {
    const x = left + layer * 9;
    const y = 221 - layer * 35;
    shape(svg, [[x, y], [x + panelWidth, y], [x + panelWidth + 24, y + 47], [x + 24, y + 47]],
      step >= 2 && [0, 2, 4].includes(layer) || step === 1 && layer === 2 ? 'heap' : 'neutral', 20);
    label(svg, x + 32, y + 24, `層 ${layer}`, { size: 12 });
    if (step >= 2 && [0, 2, 4].includes(layer)) dot(svg, [x + panelWidth * .5, y], 'reference');
  }
  label(svg, width / 2, 45, '同じ大きさの画像を重ねる', { size: 12, align: 'middle' });
  label(svg, width / 2, 306, step >= 2 ? '点はどの層でも同じUV(0.5,1)' : '各層は64×64画素', { size: 12, align: 'middle' });
}

export default {
  title: '地形画像の番号と混ぜる割合',
  summary: '三角形の三種類の配合、画像の番号、段々での補間、ワールド座標からの投影と画像の層を追います。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? props.kind as keyof typeof examples : 'weights';
    const example = examples[kind];
    return mountPlayer(el, ctx, {
      title: example.title, summary: example.notes.join(' '), steps: () => example.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 420, example.notes[step]!);
        if (kind === 'weights' || kind === 'indices') triangle(svg, width, step, kind === 'indices');
        else if (kind === 'terraces') drawTerraces(svg, width, step);
        else if (kind === 'projection') drawProjection(svg, width, step);
        else drawArray(svg, width, step);
        box(svg, 12, 348, width - 24, 58, example.captions[step]!, 'heap');
      },
    });
  },
} satisfies VizModule;
