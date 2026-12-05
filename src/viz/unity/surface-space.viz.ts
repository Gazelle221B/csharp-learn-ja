import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, canvas, label } from '../_lib/svg';

type Point = [number, number];
type Vector = [number, number, number];
type Drawing = ReturnType<typeof drawing>;

function drawing(stage: HTMLElement, width: number, summary: string) {
  const scale = Math.min(width / 260, 1.9);
  const svg = canvas(stage, width, 226 * scale, summary);
  const x = (u: number) => width / 2 + (u - 130) * scale;
  const y = (v: number) => v * scale;
  function path(points: Point[], tone: Tone, dashed = false) {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    line.setAttribute('d', 'M ' + points.map(([u, v]) => `${x(u)} ${y(v)}`).join(' L '));
    line.setAttribute('stroke', palette[tone]);
    line.setAttribute('stroke-width', '2');
    line.setAttribute('fill', 'none');
    if (dashed) line.setAttribute('stroke-dasharray', '5 5');
    svg.append(line);
  }
  function circle([u, v]: Point, radius: number, tone: Tone, solid = false) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    node.setAttribute('cx', String(x(u)));
    node.setAttribute('cy', String(y(v)));
    node.setAttribute('r', String(radius * scale));
    node.setAttribute('stroke', palette[tone]);
    node.setAttribute('fill', solid ? palette[tone] : 'none');
    svg.append(node);
  }
  return {
    path, circle,
    text([u, v]: Point, value: string, tone?: Tone) {
      label(svg, x(u), y(v), value, { size: 13 * scale, align: 'middle', tone });
    },
    arrow([u, v]: Point, [a, b]: Point, tone: Tone) {
      arrow(svg, x(u), y(v), x(a), y(b), tone);
    },
  };
}

function radial(draw: Drawing, step: number) {
  const center: Point = [116, 121];
  const p: Point = [154.4, 69.8];
  const raised: Point = [164, 57];
  draw.circle(center, 64, 'neutral');
  draw.circle(center, 3, 'neutral', true);
  draw.arrow(center, p, 'neutral');
  draw.circle(p, 4, 'reference', true);
  draw.text([190, 96], '(0.6, 0.8, 0)', 'reference');
  draw.text([108, 147], '中心');
  if (step >= 1) {
    draw.path([center, raised], 'neutral', true);
    draw.text([127, 213], 'R = 1 + 0.25 = 1.25', 'reference');
  }
  if (step === 2) {
    draw.arrow(p, raised, 'value');
    draw.circle(raised, 4, 'value', true);
    draw.text([193, 38], '(0.75, 1, 0)', 'value');
  }
}

const origin: Point = [128, 130];
const project = ([x, y, z]: Vector): Point => [origin[0] + 86 * x - 46 * z, origin[1] - 80 * y + 49 * z];

function tangentPlane(draw: Drawing) {
  const corners: Vector[] = [[-0.85, 0, -0.75], [0.85, 0, -0.75], [0.85, 0, 0.75], [-0.85, 0, 0.75]];
  const outline = corners.map(project);
  draw.path([...outline, outline[0]!], 'neutral', true);
  draw.circle(origin, 4, 'neutral', true);
}

function tangent(draw: Drawing, step: number) {
  tangentPlane(draw);
  draw.arrow(origin, project([0, 1, 0]), 'neutral');
  draw.text([143, 43], 'n');
  const t = project([1, 0, 0]);
  const b = project([0, 0, 1]);
  draw.arrow(origin, t, 'reference');
  draw.text([229, 131], 't', 'reference');
  if (step >= 1) {
    const next = project([1, 0.3, 0]);
    draw.path([t, next], 'reference', true);
    draw.arrow(origin, next, 'value');
    draw.text([220, 87], 't′', 'value');
  }
  if (step === 2) {
    draw.arrow(origin, b, 'reference');
    draw.text([66, 186], 'b', 'reference');
    const next = project([0, 0.4, 1]);
    draw.path([b, next], 'reference', true);
    draw.arrow(origin, next, 'value');
    draw.text([72, 141], 'b′', 'value');
  }
}

function projection(draw: Drawing, step: number) {
  tangentPlane(draw);
  const n = project([0, 1, 0]);
  const d = project([0.3, 0.6, 0.4]);
  const along = project([0.3, 0, 0.4]);
  draw.arrow(origin, n, 'neutral');
  draw.text([143, 43], 'n');
  if (step < 2) {
    draw.arrow(origin, d, 'reference');
    draw.text([153, 102], 'd', 'reference');
  }
  if (step >= 1) {
    draw.path([d, along], 'reference', true);
    draw.arrow(origin, along, 'reference');
    draw.text([174, 163], '接平面の傾き', 'reference');
  }
  if (step === 2) {
    // (−0.3, 1, −0.4) / sqrt(1.25)
    const length = Math.sqrt(1.25);
    const normal = project([-0.3 / length, 1 / length, -0.4 / length]);
    draw.arrow(origin, normal, 'value');
    draw.text([80, 44], '新しい法線', 'value');
    draw.text([127, 212], '(−0.268, 0.894, −0.358)', 'value');
  }
}

function contact(draw: Drawing, step: number) {
  // A local vertical cut at the same X and Z, with one scale for height.
  const at = (height: number): Point => [130, 182 - height * 440];
  draw.path([[37, 182], [224, 182]], 'neutral', true);
  draw.text([51, 204], 'Y = 0');
  draw.path([[41, 131], at(0.2), [218, 63]], 'reference');
  draw.text([66, 106], '面の断面', 'reference');
  draw.path([at(0), at(0.33)], 'neutral', true);
  if (step === 0) {
    draw.circle(at(0.3), 5, 'value', true);
    draw.text([186, 49], 'Y = 0.30', 'value');
  } else {
    draw.circle(at(0.2), 4, 'reference', true);
    draw.text([188, 111], '面 Y = 0.20', 'reference');
    if (step === 2) {
      draw.arrow(at(0.2), at(0.25), 'value');
      draw.circle(at(0.25), 5, 'value', true);
      draw.text([78, 65], '粒子 Y = 0.25', 'value');
    }
  }
}

function planeFlow(draw: Drawing, step: number, curl: boolean) {
  // Parallel level lines for the local linear model with slope (0.3, 0.4).
  const center: Point = [130, 119];
  for (const offset of [-1, 0, 1]) {
    const x = center[0] + offset * 29, y = center[1] - offset * 39;
    draw.path([[x - 58, y - 43.5], [x + 58, y + 43.5]], 'neutral', offset !== 0);
  }
  draw.text([196, 45], '高い');
  draw.text([64, 192], '低い');
  draw.circle(center, 4, 'neutral', true);
  if (step >= 1) {
    draw.arrow(center, [166, 71], 'reference');
    draw.text([115, 61], '傾き', 'reference');
  }
  if (step === 2) {
    if (curl) {
      draw.arrow(center, [178, 155], 'value');
      draw.text([181, 182], '同じ高さへ', 'value');
    } else {
      draw.arrow(center, [94, 167], 'value');
      draw.text([154, 190], '坂を下る', 'value');
    }
  }
}

function sphereCurl(draw: Drawing, step: number) {
  tangentPlane(draw);
  draw.arrow(origin, project([0, 1, 0]), 'neutral');
  draw.text([143, 42], '回す軸 n');
  if (step >= 1) {
    draw.arrow(origin, project([0.6, 0, 0.8]), 'reference');
    draw.text([143, 189], '接平面の傾き', 'reference');
  }
  if (step === 2) {
    draw.arrow(origin, project([0.8, 0, -0.6]), 'value');
    draw.text([190, 78], '外積 n × d', 'value');
    draw.text([130, 214], '速度 (0.4, 0, −0.3)', 'value');
  }
}

const modes = {
  radial: {
    title: '球の中心からの距離を変える',
    notes: ['半径1の球から、位置 (0.6, 0.8, 0) を一つ選びます。', '変位0.25を足すと、中心からの距離は1.25です。', '三つの座標を1.25倍します。中心から見た方向はそのままです。'],
    render: radial,
  },
  tangent: {
    title: '球の表面に沿う二本の向き',
    notes: ['変形前の法線 n と、表面を X 方向へ進む接線 t です。', 'X 方向へ1進む間に高さが0.3増えるので、t の外向きに0.3を足します。', 'もう一本の向き b も、Z 方向の外向きに0.4を足します。二本で変形後の面を支えます。'],
    render: tangent,
  },
  projection: {
    title: '傾きから球の新しい法線を求める',
    notes: ['半径で割った傾き d = (0.3, 0.6, 0.4) は、接平面から外へも伸びます。', '外向きの分 (0, 0.6, 0) を引き、面に沿う分 (0.3, 0, 0.4) を残します。', '元の法線から面に沿う分を引いて、長さを1にそろえます。'],
    render: projection,
  },
  contact: {
    title: '粒子を面のすぐ上へ置く',
    notes: ['X と Z を保ったまま、粒子の現在の高さ Y = 0.30 を見ます。', '同じ X と Z でノイズを読み、変位を掛けた面の高さ0.20を得ます。', '面の高さに0.05を足し、粒子の中心を Y = 0.25 に置きます。'],
    render: contact,
  },
  downhill: {
    title: '傾きの反対へ坂を下る',
    notes: ['面を真上から見ています。線は、同じ高さの場所を結びます。', '傾き (0.3, 0.4) の矢印は、いちばん急に上がる方を指します。', '向きを反対にした速度 (−0.3, −0.4) を使うと、粒子は線を横切って坂を下ります。'],
    render: (draw: Drawing, step: number) => planeFlow(draw, step, false),
  },
  curl: {
    title: '傾きを90度回して横へ流す',
    notes: ['面を真上から見ています。線は、同じ高さの場所を結びます。', '傾き (0.3, 0.4) は高さの線と直角です。', '90度回した速度 (0.4, −0.3) なら、矢印は同じ高さの線に沿います。'],
    render: (draw: Drawing, step: number) => planeFlow(draw, step, true),
  },
  'sphere-curl': {
    title: '球では、その場所の外向きを軸にする',
    notes: ['球のいちばん上の点を例にします。元の外向きは n = (0, 1, 0) です。', '半径で割って面に沿わせた傾き d は (0.3, 0, 0.4) です。', '外積 n × d で (0.4, 0, −0.3) を得ます。矢印は面に沿い、傾きにも直角です。'],
    render: sphereCurl,
  },
};

export default {
  title: '球の起伏と面の流れ',
  summary: '球の頂点と粒子を動かす向き、そのとき使う座標を段階ごとに見ます。',
  mount(el, ctx, props) {
    const kind = props?.kind;
    const mode = typeof kind === 'string' && Object.hasOwn(modes, kind)
      ? modes[kind as keyof typeof modes] : modes.radial;
    const summary = mode.notes.join(' ');
    return mountPlayer(el, ctx, {
      title: mode.title, summary, steps: () => mode.notes,
      render(stage, step, width) { mode.render(drawing(stage, width, mode.notes[step]!), step); },
    });
  },
} satisfies VizModule;
