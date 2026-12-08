import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

type V3 = [number, number, number];
type Point = [number, number];
const f = Math.fround;
const examples = {
  'cube-to-sphere': { title: '立方体の格子を球へ写す', control: '球へ移す割合', min: 0, max: 1, step: 0.05, initial: 1 },
  'analytical-formula': { title: '解析的写像の平方根を追う', control: '入力 v.y', min: -1, max: 1, step: 0.05, initial: 0.6 },
  'sphere-submeshes': { title: '共有頂点に三つの面と球の判定', control: '半径 radius', min: 0.5, max: 2, step: 0.1, initial: 1 },
  'force-attenuation': { title: '作用点と距離による力の弱まり', control: 'forceOffset', min: 0, max: 0.8, step: 0.05, initial: 0.1 },
  'spring-damping': { title: 'バネと減衰で一頂点を戻す', control: '経過フレーム', min: 0, max: 180, step: 1, initial: 15 },
  'uniform-scale': { title: 'ワールドの力をローカルへ戻す', control: '一様スケール', min: 0.5, max: 3, step: 0.1, initial: 2 },
};
type Kind = keyof typeof examples;

// Round each arithmetic result as C# float does before formatting the result.
function mapped([x, y, z]: V3): V3 {
  const x2 = f(x * x), y2 = f(y * y), z2 = f(z * z);
  const component = (value: number, a2: number, b2: number) =>
    f(value * f(Math.sqrt(f(f(f(1 - f(a2 / 2)) - f(b2 / 2)) + f(f(a2 * b2) / 3)))));
  return [component(x, y2, z2), component(y, x2, z2), component(z, x2, y2)];
}

function normalized(v: V3): V3 {
  const length = f(Math.sqrt(f(f(f(v[0] * v[0]) + f(v[1] * v[1])) + f(v[2] * v[2]))));
  return v.map(value => f(value / length)) as V3;
}

function shape(svg: SVGSVGElement, name: 'path' | 'circle' | 'polygon', attrs: Record<string, number | string>, tone: Tone) {
  const node = document.createElementNS(svg.namespaceURI, name);
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, String(value)));
  node.setAttribute('stroke', palette[tone]);
  node.setAttribute('stroke-width', '1.4');
  node.setAttribute('fill', name === 'path' ? 'none' : palette[tone]);
  if (name === 'polygon') node.setAttribute('fill-opacity', '0.13');
  svg.append(node);
  return node;
}

function path(svg: SVGSVGElement, points: Point[], tone: Tone) {
  return shape(svg, 'path', { d: points.map((p, i) => `${i ? 'L' : 'M'}${p.join(',')}`).join(' ') }, tone);
}

function dot(svg: SVGSVGElement, p: Point, tone: Tone, r = 4) {
  shape(svg, 'circle', { cx: p[0], cy: p[1], r }, tone);
}

const INV_SQRT2 = Math.SQRT1_2;
const INV_SQRT6 = 1 / Math.sqrt(6);

function projection(cx: number, cy: number, size: number) {
  return ([x, y, z]: V3): Point => [cx + (x - z) * size * INV_SQRT2, cy - (2 * y + x + z) * size * INV_SQRT6];
}

function sphere(svg: SVGSVGElement, cx: number, cy: number, size: number, map: (v: V3) => V3, amount: number, colored = false) {
  const project = projection(cx, cy, size);
  const lerpPoint = (v: V3): V3 => {
    const s = map(v);
    return [v[0] + (s[0] - v[0]) * amount, v[1] + (s[1] - v[1]) * amount, v[2] + (s[2] - v[2]) * amount];
  };
  const quads: { depth: number; points: Point[]; tone: Tone }[] = [];
  for (const axis of [0, 1, 2] as const) {
    const tone: Tone = colored ? (['heap', 'value', 'reference'] as const)[axis]! : 'reference';
    for (const sign of [-1, 1] as const) {
      const point = (a: number, b: number) => lerpPoint(axis === 0 ? [sign, a, b] : axis === 1 ? [a, sign, b] : [a, b, sign]);
      for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) {
        const left = f(-1 + a * 0.2), right = f(-1 + (a + 1) * 0.2);
        const low = f(-1 + b * 0.2), high = f(-1 + (b + 1) * 0.2);
        const q0 = point(left, low), q1 = point(right, low), q2 = point(right, high), q3 = point(left, high);
        const avg: V3 = [(q0[0] + q1[0] + q2[0] + q3[0]) / 4, (q0[1] + q1[1] + q2[1] + q3[1]) / 4, (q0[2] + q1[2] + q2[2] + q3[2]) / 4];
        const u: V3 = [q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]];
        const v2: V3 = [q3[0] - q0[0], q3[1] - q0[1], q3[2] - q0[2]];
        let nx = u[1] * v2[2] - u[2] * v2[1];
        let ny = u[2] * v2[0] - u[0] * v2[2];
        let nz = u[0] * v2[1] - u[1] * v2[0];
        if (nx * avg[0] + ny * avg[1] + nz * avg[2] < 0) {
          nx = -nx; ny = -ny; nz = -nz;
        }
        if (-nx + ny - nz <= 0) continue;
        quads.push({
          depth: -avg[0] + avg[1] - avg[2],
          points: [q0, q1, q2, q3].map(project),
          tone,
        });
      }
    }
  }
  quads.sort((p, q) => p.depth - q.depth);
  for (const q of quads) {
    shape(svg, 'polygon', { points: q.points.map(p => p.join(',')).join(' ') }, q.tone);
  }
}

function cellArea(map: (v: V3) => V3, lower: number, amount = 1) {
  const corner = (v: V3): V3 => {
    const s = map(v);
    return [v[0] + (s[0] - v[0]) * amount, v[1] + (s[1] - v[1]) * amount, v[2] + (s[2] - v[2]) * amount];
  };
  const p = [corner([lower, lower, 1]), corner([f(lower + 0.2), lower, 1]), corner([lower, f(lower + 0.2), 1]), corner([f(lower + 0.2), f(lower + 0.2), 1])];
  function triangle(a: V3, b: V3, c: V3) {
    const u = b.map((value, i) => value - a[i]!) as V3;
    const v = c.map((value, i) => value - a[i]!) as V3;
    return Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2;
  }
  return triangle(p[0]!, p[1]!, p[2]!) + triangle(p[1]!, p[3]!, p[2]!);
}

function springStep(displacement: number, velocity: number, deltaTime: number) {
  const restored = f(velocity - f(f(displacement * 20) * deltaTime));
  const damping = Math.max(0, Math.min(1, f(1 - f(5 * deltaTime))));
  const damped = f(restored * damping);
  return { restored, damping, velocity: damped, displacement: f(displacement + f(damped * deltaTime)) };
}

function notes(kind: Kind, value: number) {
  if (kind === 'cube-to-sphere') return [
    `外殻の整数座標を−1〜1へ移し、球への移動を${Math.round(value * 100)}%にしています。左右で同じ10分割を使います。`,
    '単純正規化は面の角を中心へ強く寄せます。下の面積比は、中心セルの面積を角セルの面積で割った値です。',
    '解析的写像は座標ごとの平方根で格子の偏りを抑えます。完全な等面積にはなりません。頂点番号と接続は共通です。',
  ];
  if (kind === 'analytical-formula') return [
    `外殻の一点v=(1,${value.toFixed(2)},0.6)を選びます。まずy²とz²を計算します。`,
    '1から二軸の二乗の半分を引き、二乗どうしの積の3分の1を足します。各演算はC#のfloatと同じ順番です。',
    '平方根にv.xを掛けるとs.xです。同じ式の軸を入れ替えてs.yとs.zを求め、s×radiusを位置にします。',
  ];
  if (kind === 'sphere-submeshes') return [
    '10分割の外殻は602頂点です。球への写像後も、共有する頂点番号と三角形の配列を使います。',
    'Z面はxy、X面はyz、Y面はxzをcolor×255から読みます。各サブメッシュは1200インデックスです。',
    `SphereColliderの中心はローカル原点、半径は${value.toFixed(1)}です。法線sの長さは1のまま、位置にだけ半径を掛けます。`,
  ];
  if (kind === 'force-attenuation') return [
    `命中点(0,0,1)へ法線×${value.toFixed(2)}を足し、球の外へ作用点をずらします。表面への力は内向きになります。`,
    'pointToVertexは頂点−作用点です。ワールドの作用点をInverseTransformPointで戻し、一様スケールを距離へ掛けます。',
    'force=10、deltaTime=1/60で、速度へnormalized方向×force/(1+d²)×deltaTimeを加算します。遠い頂点ほど小さい力です。',
  ];
  if (kind === 'spring-damping') return [
    `最初の変位を−0.2、速度を0にして、1/60秒を${Math.round(value)}回進めます。springForce=20、damping=5です。`,
    'まずvelocity−=displacement×20×deltaTime、次にvelocity×=Clamp01(1−5×deltaTime)とします。',
    '最後に変位へvelocity×deltaTimeを足します。大きなdeltaTimeでも減衰係数は0以上です。曲線は同じ更新式で計算しています。',
  ];
  return [
    `回転なし、位置X=3、一様スケール${value.toFixed(1)}のTransformを使います。親がある場合もInverseTransformPointは親の変換を含めて戻します。`,
    '完成コードはlocalScale.xをuniformScaleに使います。この例では親のスケールは1で、X・Y・Zを同じ倍率にそろえます。',
    'ローカル変位へuniformScaleを掛けてバネを計算し、速度の積分ではuniformScaleで割ります。ワールドで同じ変位になることを確かめます。',
  ];
}

export default {
  title: '球の写像と実行時の頂点変形',
  summary: '立方体から球への二つの写像、三つの面、距離による力の弱まり、バネと減衰、一様スケールの計算を操作して追います。',
  mount(el, ctx, props = {}) {
    const kind: Kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind) ? props.kind as Kind : 'cube-to-sphere';
    const example = examples[kind];
    let value = example.initial;
    return mountPlayer(el, ctx, {
      title: example.title, summary: notes(kind, value).join(' '), steps: () => notes(kind, value),
      setup(controls, reset) {
        const field = document.createElement('label');
        field.className = 'viz-field';
        const name = document.createElement('span');
        name.textContent = example.control;
        const input = document.createElement('input');
        input.type = 'range';
        input.min = String(example.min); input.max = String(example.max); input.step = String(example.step); input.value = String(value);
        input.setAttribute('aria-label', example.control);
        input.style.width = 'min(12rem, 100%)';
        const output = document.createElement('output');
        output.textContent = String(value);
        input.addEventListener('input', () => { value = f(Number(input.value)); output.textContent = Number(value.toFixed(2)).toString(); reset(); });
        field.append(name, input, output); controls.append(field);
      },
      render(stage, step, width) {
        const stacked = width < 500;
        const comparison = kind === 'cube-to-sphere';
        const height = comparison && stacked ? 610 : 430;
        const svg = canvas(stage, width, height, notes(kind, value)[step]!);
        const middle = width / 2;
        if (kind === 'cube-to-sphere') {
          const panelWidth = stacked ? width : width / 2;
          for (let i = 0; i < 2; i++) {
            const cx = stacked ? middle : panelWidth * (i + 0.5);
            const top = stacked ? i * 290 : 0;
            const map = i === 0 ? normalized : mapped;
            label(svg, cx, top + 20, i === 0 ? '単純正規化' : '解析的写像', { align: 'middle', bold: true });
            sphere(svg, cx, top + 145, Math.min(panelWidth / 3.4, 100), map, value);
            label(svg, cx, top + 260, `中心 / 角 = ${(cellArea(map, 0, value) / cellArea(map, 0.8, value)).toFixed(3)}`, { align: 'middle', size: 12 });
          }
          if (!stacked) box(svg, 12, 332, width - 24, 65, ['同じ外殻602頂点・10分割', `位置 = cube + (sphere − cube) × ${value.toFixed(2)}`], 'reference');
          return;
        }
        if (kind === 'analytical-formula') {
          const y2 = f(value * value), z2 = f(f(0.6) * f(0.6));
          const halfY = f(y2 / 2), halfZ = f(z2 / 2), product = f(f(y2 * z2) / 3);
          const radicand = f(f(f(1 - halfY) - halfZ) + product);
          const s = mapped([1, value, f(0.6)]);
          label(svg, middle, 22, `v = (1, ${value.toFixed(2)}, 0.6)`, { align: 'middle', bold: true });
          box(svg, 12, 55, width - 24, 65, [`y² = ${y2.toFixed(4)}`, `z² = ${z2.toFixed(4)}`], step === 0 ? 'value' : 'neutral');
          arrow(svg, middle, 125, middle, 145, 'reference');
          box(svg, 12, 150, width - 24, 75, [`1 − ${halfY.toFixed(4)} − ${halfZ.toFixed(4)}`, `+ ${product.toFixed(4)} = ${radicand.toFixed(4)}`], step === 1 ? 'value' : 'neutral');
          arrow(svg, middle, 230, middle, 250, 'reference');
          box(svg, 12, 255, width - 24, 60, [`s.x = 1 × √${radicand.toFixed(4)}`, `= ${s[0].toFixed(6)}`], step === 2 ? 'value' : 'neutral');
          label(svg, middle, 353, `s.y = ${s[1].toFixed(4)}`, { align: 'middle', size: 12 });
          label(svg, middle, 378, `s.z = ${s[2].toFixed(4)}`, { align: 'middle', size: 12 });
          return;
        }
        if (kind === 'sphere-submeshes') {
          const sphereSize = Math.min(width / 3.4, 115) * (0.7 + value * 0.2);
          sphere(svg, middle, 175, sphereSize, mapped, 1, true);
          if (step === 2) {
            const radius = sphereSize;
            const outline = shape(svg, 'circle', { cx: middle, cy: 175, r: radius }, 'warning');
            outline.setAttribute('fill', 'none'); outline.setAttribute('stroke-dasharray', '6 4');
            arrow(svg, middle, 175, middle + radius, 175, 'warning');
            dot(svg, [middle, 175], 'warning');
          }
          label(svg, middle, 24, 'Z / xy　X / yz　Y / xz', { align: 'middle', size: 12 });
          box(svg, 12, 332, width - 24, 65, step === 0 ? ['602頂点を共有', '3600インデックス / 1200三角形'] : step === 1 ? ['cubeUV = Color32(x,y,z,0)', 'Z・X・Yの3サブメッシュ'] : ['SphereCollider.center = zero', `radius = ${value.toFixed(1)}`], 'reference');
          return;
        }
        if (kind === 'force-attenuation') {
          const scale = Math.min((width - 70) / 3, 95);
          const origin: Point = [middle, 210];
          const sphereRadius = scale;
          const outline = shape(svg, 'circle', { cx: origin[0], cy: origin[1], r: sphereRadius }, 'reference');
          outline.setAttribute('fill-opacity', '.08');
          const hit: Point = [middle, origin[1] - scale];
          const forcePoint: Point = [middle, hit[1] - value * scale];
          arrow(svg, hit[0], hit[1], forcePoint[0], forcePoint[1], 'warning');
          dot(svg, hit, 'reference'); dot(svg, forcePoint, 'warning', 5);
          label(svg, middle + 10, forcePoint[1] - 12, '作用点', { size: 12, tone: 'warning' });
          label(svg, middle - 10, hit[1] + 16, '命中点', { align: 'end', size: 12 });
          const d = f(value), far = f(2 + value);
          const forceNear = f(10 / f(1 + f(d * d)));
          const forceFar = f(10 / f(1 + f(far * far)));
          const increment = f(forceNear * f(1 / 60));
          if (step > 0) {
            if (d === 0) {
              label(svg, middle + 10, hit[1] + 16, '向きなし', { size: 12, tone: 'value' });
            } else {
              arrow(svg, middle - 10, hit[1] + 4, middle - 10, hit[1] + 4 + forceNear * 5, 'value');
            }
            arrow(svg, middle, origin[1] + scale, middle, origin[1] + scale + forceFar * 5, 'heap');
          }
          box(svg, 12, 332, width - 24, 78, step === 0 ? [`forceOffset = ${value.toFixed(2)}`, 'point = hit + normal × offset'] : step === 1 ? [`近い頂点 F = ${forceNear.toFixed(4)}`, `遠い頂点 F = ${forceFar.toFixed(4)}`] : [`d² = ${f(d * d).toFixed(4)}`, d === 0 ? '作用点と同じ頂点の速度増分 = 0' : `速度増分 = −${increment.toFixed(6)}`], 'value');
          return;
        }
        if (kind === 'spring-damping') {
          const dt = f(1 / 60);
          const states = [{ displacement: f(-0.2), velocity: 0 }];
          for (let i = 0; i < 180; i++) states.push(springStep(states[i]!.displacement, states[i]!.velocity, dt));
          const state = states[Math.round(value)]!;
          const next = springStep(state.displacement, state.velocity, dt);
          const left = 36, right = width - 20, top = 70, baseline = 135;
          path(svg, [[left, baseline], [right, baseline]], 'neutral');
          path(svg, states.map((s, i) => [left + (right - left) * i / 180, baseline - s.displacement * 380]), 'reference');
          dot(svg, [left + (right - left) * value / 180, baseline - state.displacement * 380], 'warning', 5);
          label(svg, left, top - 25, '変位', { size: 12 });
          label(svg, right, 235, '3秒 →', { align: 'end', size: 12 });
          const px = middle + state.displacement * 220;
          path(svg, [[middle, 245], [middle, 305]], 'neutral').setAttribute('stroke-dasharray', '4 3');
          dot(svg, [px, 280], 'reference', 6);
          const vector = step === 0 ? -state.displacement * 20 * 10 : (step === 1 ? next.restored : next.velocity) * 65;
          arrow(svg, px, 280, px + vector, 280, 'value');
          label(svg, middle, 25, `frame ${Math.round(value)} / ${(value / 60).toFixed(3)}秒`, { align: 'middle', bold: true });
          box(svg, 12, 332, width - 24, 78, step === 0 ? [`変位 = ${state.displacement.toFixed(6)}`, `バネ加速度 = ${f(-state.displacement * 20).toFixed(6)}`] : step === 1 ? [`減衰係数 = ${next.damping.toFixed(6)}`, `速度 = ${next.velocity.toFixed(6)}`] : [`次の変位 = ${next.displacement.toFixed(6)}`, 'deltaTime=0.5 → 係数0'], 'value');
          return;
        }
        const scale = Math.max(value, 0.0001);
        const worldPoint = f(3 + scale), localPoint = f(f(worldPoint - 3) / scale);
        const localDisplacement = f(-0.2 / scale);
        const displacement = f(localDisplacement * scale);
        const next = springStep(displacement, 0, f(1 / 60));
        const deltaLocal = f(next.velocity * f(f(1 / 60) / scale));
        const left = 35, right = width - 35;
        label(svg, middle, 22, `uniformScale = ${scale.toFixed(1)}`, { align: 'middle', bold: true });
        path(svg, [[left, 103], [right, 103]], 'neutral');
        path(svg, [[left, 243], [right, 243]], 'neutral');
        dot(svg, [left, 103], 'neutral'); dot(svg, [right, 103], 'warning');
        dot(svg, [left, 243], 'neutral'); dot(svg, [right, 243], 'reference');
        label(svg, left, 72, '原点 X=3', { size: 12 });
        label(svg, right, 72, `世界 X=${worldPoint.toFixed(2)}`, { align: 'end', size: 12 });
        label(svg, left, 272, 'ローカル 0', { size: 12 });
        label(svg, right, 272, `局所 X=${localPoint.toFixed(2)}`, { align: 'end', size: 12 });
        arrow(svg, middle, 125, middle, 217, 'reference');
        label(svg, middle, 166, '(world − 3) / scale', { align: 'middle', size: 12 });
        box(svg, 12, 332, width - 24, 78, step === 0 ? [`InverseTransformPoint → ${localPoint.toFixed(4)}`, '位置と一様スケールを逆変換'] : step === 1 ? [`局所変位 = ${localDisplacement.toFixed(6)}`, `× scale → ${displacement.toFixed(6)}`] : [`局所の移動 = ${deltaLocal.toFixed(6)}`, `世界の移動 = ${f(deltaLocal * scale).toFixed(6)}`], 'reference');
      },
    });
  },
} satisfies VizModule;
