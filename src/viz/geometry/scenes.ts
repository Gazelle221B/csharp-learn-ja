// 図はすべて同じ縮尺の縦横軸を使う。SVG の下向きの y はここで反転する。
export const num = (n: number) => String(+n.toFixed(2));
export const pair = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
export const wrap = (a: number) => ((a % 360) + 360) % 360;
export const delta = (a: number, b: number) => wrap(b - a + 180) - 180;
export const rad = (a: number) => (a * Math.PI) / 180;
export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

const ink = 'currentColor';
const accent = 'var(--sl-color-text-accent)';
const paper = 'var(--sl-color-bg)';
export type Point = [number, number];
export function plot(left: number, bottom: number, scale: number, axes = 'xy') {
  let svg = '';
  const X = (x: number) => num((x - left) * scale);
  const Y = (y: number) => num(240 - (y - bottom) * scale);
  const right = left + 300 / scale;
  const top = bottom + 240 / scale;
  function line(x: number, y: number, u: number, v: number, type = 'line') {
    const color = type === 'main' ? accent : ink;
    const weight = type === 'grid' ? 0.7 : type === 'main' ? 3.5 : 1.8;
    const opacity = type === 'grid' ? 0.19 : type === 'axis' ? 0.6 : 1;
    const dash = type === 'dash' ? 'stroke-dasharray="5 4"' : '';
    svg += `<line x1="${X(x)}" y1="${Y(y)}" x2="${X(u)}" y2="${Y(v)}" stroke="${color}" stroke-width="${weight}" opacity="${opacity}" ${dash}/>`;
  }
  function arrow(x: number, y: number, u: number, v: number, main = true) {
    const length = Math.hypot(u - x, v - y) * scale;
    if (length < 1) return;
    const angle = (-Math.atan2(v - y, u - x) * 180) / Math.PI;
    const h = Math.min(11, length * 0.55);
    line(x, y, u, v, main ? 'main' : 'line');
    svg += `<path transform="translate(${X(u)} ${Y(v)}) rotate(${angle})" d="M1 0 L-${h} -${h * 0.55} L-${h} ${h * 0.55}Z" fill="${main ? accent : ink}"/>`;
  }
  function dot(x: number, y: number, open = false) {
    svg += `<circle cx="${X(x)}" cy="${Y(y)}" r="${open ? 6 : 4.5}" stroke="${open ? ink : accent}" stroke-width="2" fill="${open ? paper : accent}"/>`;
  }
  function circle(x: number, y: number, r: number, main = true) {
    svg += `<circle cx="${X(x)}" cy="${Y(y)}" r="${num(r * scale)}" stroke="${main ? accent : ink}" stroke-width="2" fill="${main ? accent : ink}" fill-opacity=".08"/>`;
  }
  function box(x: number, y: number, w: number, h: number, main = false) {
    svg += `<rect x="${X(x)}" y="${Y(y + h)}" width="${num(w * scale)}" height="${num(h * scale)}" stroke="${main ? accent : ink}" stroke-width="2" fill="${main ? accent : ink}" fill-opacity=".09"/>`;
  }
  function label(x: number, y: number, value: string) {
    svg += `<text x="${X(x)}" y="${Y(y)}" text-anchor="middle" dominant-baseline="central" font-size="16" font-weight="600" fill="currentColor" stroke="${paper}" stroke-width="4" paint-order="stroke">${value}</text>`;
  }
  function path(points: Point[], type = 'line') {
    for (let i = 1; i < points.length; i++) line(...points[i - 1], ...points[i], type);
  }
  if (axes) {
    for (let i = Math.ceil(left); i <= right; i++) line(i, bottom, i, top, i ? 'grid' : 'axis');
    for (let i = Math.ceil(bottom); i <= top; i++) line(left, i, right, i, i ? 'grid' : 'axis');
    label(right - 21 / scale, top - 17 / scale, '+' + axes[0] + '→');
    label(left + 22 / scale, top - 17 / scale, '↑+' + axes[1]);
  }
  function result(first: string, second: string) {
    return { svg, first, second };
  }
  return { line, arrow, dot, circle, box, label, path, result };
}

export const scenes = {
  home(n: number) {
    const p = plot(-1, -1, 29);
    const a: Point = [1, 1],
      b: Point = [4, 5];
    p.arrow(...(n ? b : a), ...(n ? a : b));
    p.dot(...(n ? b : a), true);
    p.label(1, 0.35, 'A');
    p.label(4, 5.6, 'B');
    return p.result(
      n ? 'B から A へ ・ 差 (−3, −4)' : 'A から B へ ・ 差 (3, 4)',
      '行きも帰りも長さ 5',
    );
  },
  routes(n: number) {
    const p = plot(-1, -1, 25);
    const points: Point[] = [
      [1, 6],
      [4, 2],
      [8, 2],
    ];
    for (const q of points) p.dot(...q, true);
    const [x, y] = points[n - 1];
    p.arrow(4, 2, x, y);
    p.dot(4, 2);
    return p.result(
      `目的地 ${pair(x, y)} ・ 差 ${pair(x - 4, y - 2)}`,
      `距離 ${Math.hypot(x - 4, y - 2)}`,
    );
  },
  pivot(n: number) {
    const p = plot(-4.5, -3, 30);
    const u = Math.cos(rad(n)),
      v = Math.sin(rad(n));
    p.arrow(0, 0, u, v, false);
    p.line(-5 * v, 5 * u, 5 * v, -5 * u, 'dash');
    const values = [4, 0, -2].map((x) => {
      const dot = x * u + 3 * v;
      p.dot(x, 3, dot <= 1e-10);
      return num(dot);
    });
    return p.result(
      `右の板から順に内積 ${values.join('、')}`,
      '塗った点だけが前。破線は真横の境界',
    );
  },
  residual(n: number) {
    const p = plot(-2, -2, 31);
    const x = n * 0.6,
      y = n * 0.8;
    p.line(-1.5, -2, 4.5, 6);
    p.arrow(x, y, 3, 1);
    p.dot(x, y, true);
    return p.result(
      `線路から板まで約 ${num(Math.hypot(3 - x, 1 - y))}`,
      `残りと正面の内積 ${num(2.6 - n)}`,
    );
  },
  heading(n: number) {
    const p = plot(-5, -4, 30);
    const [x, y] = [
      [4, 0],
      [3, 3],
      [-1, 0],
    ][n - 1];
    p.path(
      [
        [4, -4],
        [0, 0],
        [4, 4],
      ],
      'dash',
    );
    p.dot(4, 0, true);
    p.dot(3, 3, true);
    p.dot(-1, 0, true);
    p.arrow(0, 0, x, y);
    return p.result(
      `板 ${'ABC'[n - 1]} ・ 奥行き ${x} ・ 横へのずれ ${Math.abs(y)}`,
      ['A を記録', '手前の B に更新', 'C は後ろ。B を保つ'][n - 1],
    );
  },
  upright(n: number) {
    const p = plot(-5, -3, 30);
    p.arrow(0, 0, 0, 1, false);
    p.arrow(0, 0, n, 2);
    p.line(0, -2, 0, 4, 'dash');
    return p.result(`A = (0, 1)、B = ${pair(n, 2)}`, `0 × 2 − 1 × (${n}) = ${-n}`);
  },
  segment(n: number) {
    const p = plot(-3, -2, 25);
    p.line(-2, -1, 8, 4, 'dash');
    p.arrow(0, 0, 4, 2, false);
    p.dot(n, n / 2);
    return p.result(
      '道の延長線上なので外積は 0',
      n < 0 ? '始点より手前' : n > 4 ? '終点の先' : '両端を含む区間の中',
    );
  },
  columns(n: number) {
    const p = plot(-1, -1, 29);
    const [x, y] = [
      [0, 0],
      [1, 0],
      [0, 1],
    ][n];
    p.arrow(0, 0, 5, 1, false);
    p.arrow(5, 1, 5 - 2 * y, 1 + 2 * x);
    p.dot(5, 1, true);
    p.dot(5 - 2 * y, 1 + 2 * x);
    return p.result(
      `部品 ${pair(x, y)} → 机 ${pair(5 - 2 * y, 1 + 2 * x)}`,
      ['台の原点', '原点との差が左列 u', '原点との差が右列 v'][n],
    );
  },
  unequal(n: number) {
    const p = plot(-3, -1, 30);
    p.arrow(0, 0, 0, n, false);
    p.arrow(0, 0, 0, 1);
    p.line(0, n, 2, n, 'dash');
    p.line(0, 1, 2, 1, 'dash');
    p.line(0, 0, n, 0, 'dash');
    return p.result(`横だけ伸ばしてから回すと (0, ${n})`, '回してから横だけ伸ばすと (0, 1)');
  },
  fullTurn(n: number) {
    const p = dial();
    const a = 90 * n;
    needle(p, a, 3);
    arc(p, 0, Math.min(360, a), 2.5);
    arc(p, 0, Math.max(0, a - 360), 2);
    return p.result(`合計 ${a}° ・ 表示 ${wrap(a)}°`, `終えた周回 ${Math.floor(a / 360)} 周`);
  },
  axesOrder(n: number) {
    const p = plot(-4, -4, 30, '');
    // 紙に斜めから写した三軸。奥行きの正方向を左下に描く。
    const r: Point = [4, 0],
      u: Point = [0, 3],
      f: Point = [-2.6, -2.6];
    for (const q of [r, u, f]) p.line(0, 0, ...q, 'dash');
    p.label(4.7, 0, 'x');
    p.label(0, 3.6, 'y');
    p.label(-3.1, -3.1, 'z');
    p.arrow(0, 0, ...[r, u, f][n], false);
    p.arrow(0, 0, ...[r, r, u][n]);
    return p.result(
      ['細い棒は右', '細い棒は z 回転で上', '細い棒は x 回転で手前'][n],
      ['太い棒も右', '太い棒は x 回転で右のまま', '太い棒は z 回転で上'][n],
    );
  },
  touching(n: number) {
    const p = plot(-1, -1, 28);
    p.box(1, 1, 3, 2);
    p.box(4, 2, 2, 2, true);
    p.line(4, 2, 4, 3, 'main');
    p.dot(4, 2, !n);
    p.dot(4, 3, !n);
    return p.result(
      n ? '端を含める 4 ≤ 4' : '幅が必要 4 < 4 は偽',
      n ? '接触あり' : '重なる面積は 0',
    );
  },
  sampling(n: number) {
    const p = plot(-1, -4, 24);
    p.line(5, -3, 5, 3);
    let hits = 0;
    for (let i = 0; i <= n; i++) {
      const x = 1 + (8 * i) / n,
        hit = Math.abs(x - 5) <= 1;
      p.circle(x, 0, 1, hit);
      p.dot(x, 0, !hit);
      if (hit) hits++;
    }
    return p.result(`等間隔で ${n + 1} か所を調べる`, `壁に届いた記録は ${hits} 個`);
  },
  altitude(n: number) {
    const p = plot(-4, -4, 30, 'zy');
    p.arrow(0, 0, 4, n);
    p.line(1, -3, 1, 3);
    p.line(4, 0, 4, n, 'dash');
    p.dot(1, n / 4);
    return p.result(
      `横から見たスクリーンの高さ ${num(n / 4)}`,
      `画面の v = 90 − (${30 * n}) = ${90 - 30 * n}`,
    );
  },
  occlude(n: number) {
    const p = plot(-4, -1, 24, 'xz');
    p.line(0, 0, 4, 8, 'dash');
    p.dot(3, 6, true);
    p.dot(n, 2);
    p.arrow(0, 0, n, 2);
    return p.result(
      `奥の点 u = 220、手前の点 u = ${160 + 60 * n}`,
      n === 1 ? '同じ画面位置。手前の点が重なる' : '横位置が異なる',
    );
  },

  // 二点の差と距離
  target(n: number) {
    const p = plot(-3, -1, 30);
    p.path(
      [
        [1, 1],
        [n, 1],
        [n, 5],
      ],
      'dash',
    );
    p.arrow(1, 1, n, 5);
    p.dot(1, 1, true);
    p.label(1, 0.35, 'A');
    p.label(n, 5.6, 'B');
    p.label(-0.45, -0.45, '0');
    return p.result(`A (1, 1) → B ${pair(n, 5)}`, `差 ${pair(n - 1, 4)} ・ 右が正、左が負`);
  },
  shift(n: number) {
    const p = plot(-3, -1, 30);
    p.arrow(1, 1, 4, 5, false);
    p.arrow(n, 1, n + 3, 5);
    p.line(1, 1, n, 1, 'dash');
    p.line(4, 5, n + 3, 5, 'dash');
    p.dot(n, 1, true);
    return p.result(`出発 ${pair(n, 1)} → 到着 ${pair(n + 3, 5)}`, '両方の点が動いても差は (3, 4)');
  },
  distance(n: number) {
    const p = plot(-1, -1, 30);
    p.path(
      [
        [0, 0],
        [n, 0],
        [n, 4],
      ],
      'dash',
    );
    p.arrow(0, 0, n, 4);
    p.label(n / 2, -0.5, String(n));
    p.label(n + 0.53, 2, '4');
    return p.result(
      `道沿い ${n + 4} ・ 直線 ${num(Math.hypot(n, 4))}`,
      `直線の長さの2乗 = ${n * n} + 16 = ${n * n + 16}`,
    );
  },
  squares(n: number) {
    const p = plot(-0.6, -0.6, 20);
    p.box(0, 0, n, n);
    p.box(0, n, 4, 4);
    const r = Math.hypot(n, 4);
    p.box(6.5, 0, r, r, true);
    p.label(n / 2, n / 2, String(n * n));
    p.label(2, n + 2, '16');
    p.label(6.5 + r / 2, r / 2, String(n * n + 16));
    return p.result(`辺 ${n} と 4 の正方形の面積の和`, `右の正方形の一辺は約 ${num(r)}`);
  },
  unit(n: number) {
    const p = plot(-4.5, -1.5, 32);
    const x = n * 0.6,
      y = n * 0.8;
    p.circle(0, 0, 1, false);
    p.arrow(0, 0, x, y, false);
    p.dot(x, y, true);
    if (n) p.arrow(0, 0, 0.6, 0.8);
    return p.result(
      `元の矢印 ${pair(x, y)} ・ 長さ ${n}`,
      n ? '円の縁まで縮めると (0.6, 0.8)' : '長さ 0。向きは決まらない',
    );
  },
  stride(n: number) {
    const p = plot(-1, -1, 26);
    p.line(1, 1, 5.5, 7, 'dash');
    p.dot(4, 5, true);
    p.arrow(1, 1, 1 + 0.6 * n, 1 + 0.8 * n);
    p.dot(1, 1);
    return p.result(
      `次の点 ${pair(1 + 0.6 * n, 1 + 0.8 * n)}`,
      n > 5 ? `目的地を ${n - 5} 通過` : `残り ${5 - n}`,
    );
  },
  diagonal(n: number) {
    const p = plot(-6, -6, 20);
    p.circle(0, 0, n, false);
    p.arrow(0, 0, n, 0, false);
    p.arrow(0, 0, n, n, false);
    p.arrow(0, 0, n / Math.SQRT2, n / Math.SQRT2);
    return p.result(
      `両軸に ${n} ずつ足すと約 ${num(n * Math.SQRT2)}`,
      `斜めでも円の縁までなら距離 ${n}`,
    );
  },
  stops(n: number) {
    const p = plot(-1, -1, 22);
    p.line(0, 0, 6, 8, 'dash');
    for (const d of [0, 4, 8, 10]) p.dot(d * 0.6, d * 0.8, true);
    const d = Math.min(4 * n, 10);
    p.arrow(0, 0, d * 0.6, d * 0.8);
    p.dot(d * 0.6, d * 0.8);
    return p.result(`累計 ${d} ・ 残り ${10 - d}`, `現在地 ${pair(d * 0.6, d * 0.8)}`);
  },
  // 前への長さと見える範囲
  front(n: number) {
    const p = plot(-5, -3, 30);
    p.arrow(0, 0, 1, 0, false);
    p.arrow(0, 0, n, 3);
    p.line(n, 3, n, 0, 'dash');
    p.dot(n, 0, true);
    return p.result(`相手 ${pair(n, 3)} ・ 内積 ${n}`, n > 0 ? '前側' : n < 0 ? '後ろ側' : '真横');
  },
  facing(n: number) {
    const p = plot(-4.5, -3.75, 32);
    const x = 3 * Math.cos(rad(n)),
      y = 3 * Math.sin(rad(n));
    p.circle(0, 0, 3, false);
    p.arrow(0, 0, 1, 0, false);
    p.line(x, y, x, 0, 'dash');
    p.arrow(0, 0, x, y);
    p.dot(x, 0, true);
    return p.result(`半径 3 の影 ${num(x)}`, `影 ÷ 半径 = cos(${n}°) ≈ ${num(x / 3)}`);
  },
  shadow(n: number) {
    const p = plot(-4, -3, 30);
    const d = (3 * n + 4) / 5,
      x = 0.6 * d,
      y = 0.8 * d;
    p.line(-2.25, -3, 3.75, 5);
    p.arrow(0, 0, 0.6, 0.8, false);
    p.line(n, 1, x, y, 'dash');
    p.dot(n, 1, true);
    p.arrow(0, 0, x, y);
    p.dot(x, y);
    return p.result(`前へ ${num(d)} ・ 影 ${pair(x, y)}`, `影から相手へ ${pair(n - x, 1 - y)}`);
  },
  ruler(n: number) {
    const p = plot(-1, -2, 30);
    p.dot(3, 4);
    p.line(3, 4, 3, 0, 'dash');
    p.dot(3, 0, true);
    for (let i = 0; i < n; i++) p.arrow(i, 0, i + 1, 0, false);
    p.arrow(0, 0, 3, 4);
    return p.result(`前向き (${n}, 0) ・ 内積 ${n * 3}`, `長さ ${n} で割ると前への距離は 3`);
  },
  cone(n: number) {
    const p = plot(-2, -5.5, 21);
    for (const sign of [-1, 1]) p.line(0, 0, 3, sign * 3 * Math.sqrt(3), 'dash');
    p.arrow(0, 0, 1, 0, false);
    p.arrow(0, 0, n, 4);
    const ratio = n / Math.hypot(n, 4);
    return p.result(
      `前への割合 ${num(ratio)} ・ 境は 0.5`,
      ratio >= 0.5 ? '左右60度の中' : '視野の外',
    );
  },
  range(n: number) {
    const p = plot(-5, -5, 24);
    p.path(
      [
        [5, -5],
        [0, 0],
        [5, 5],
      ],
      'dash',
    );
    p.line(4, -4, 4, 4);
    p.dot(4, 0, true);
    p.label(4.7, 0, 'A');
    p.circle(0, 0, 4, false);
    p.arrow(0, 0, 3, n);
    p.label(2.2, n > 0 ? n + 0.3 : n - 0.3, 'B');
    return p.result(
      `B の奥行き 3 ・ 距離 ${num(Math.hypot(3, n))}`,
      Math.abs(n) > 3 ? '範囲外。A だけが残る' : '手前は B。A の奥行きは 4',
    );
  },
  offset(n: number) {
    const p = plot(-2, -1, 29);
    p.arrow(2, 2, 4, 3, false);
    p.line(0, 6, 3.5, -1, 'dash');
    p.arrow(2, 2, 1, n);
    p.dot(2, 2, true);
    return p.result(
      `差 ${pair(-1, n - 2)} ・ 内積 ${n - 4}`,
      n > 4 ? '観察者より前' : n === 4 ? '横の境界' : '観察者より後ろ',
    );
  },
  // 外積。見下ろす面を変えて法線を確かめる
  side(n: number) {
    const p = plot(-2, -3, 30);
    p.line(-2, -2 / 3, 8, 8 / 3, 'dash');
    p.arrow(0, 0, 3, 1, false);
    p.arrow(0, 0, 3, n);
    return p.result(
      `3 × ${n} − 1 × 3 = ${3 * n - 3}`,
      n > 1 ? '道の左' : n < 1 ? '道の右' : '道の線上',
    );
  },
  area(n: number) {
    const p = plot(-2, -4, 30);
    p.arrow(0, 0, 3, 0, false);
    p.arrow(0, 0, 1, n);
    p.path(
      [
        [1, n],
        [4, n],
        [3, 0],
      ],
      'dash',
    );
    p.line(1, 0, 1, n);
    return p.result(`底辺 3 × 高さ ${Math.abs(n)} = ${3 * Math.abs(n)}`, `符号を付けると ${3 * n}`);
  },
  swap(n: number) {
    const p = plot(-3, -3, 32);
    const a: Point = [2, 0],
      b: Point = [0, 3];
    p.arrow(0, 0, ...(n ? b : a), false);
    p.arrow(0, 0, ...(n ? a : b));
    p.label(2.6, 0, n ? '②' : '①');
    p.label(0, 3.55, n ? '①' : '②');
    p.circle(-1.4, -1.4, 0.68, false);
    if (n) {
      p.line(-1.75, -1.75, -1.05, -1.05);
      p.line(-1.75, -1.05, -1.05, -1.75);
    } else p.dot(-1.4, -1.4);
    return p.result(
      n ? '上 → 右 ・ z = −6' : '右 → 上 ・ z = +6',
      n ? '× 紙の奥へ' : '点 紙から手前へ',
    );
  },
  flat(n: number) {
    const p = plot(-5, -3, 30);
    p.arrow(0, 0, 2, 0, false);
    p.arrow(0, 0, n, 0);
    p.dot(n, 0, true);
    return p.result('外積 0 ・ 面積 0', n ? (n > 0 ? '同じ向き' : '反対向き') : '片方が長さ 0');
  },
  ramp(n: number) {
    const p = plot(-4, -2, 30, 'yz');
    p.arrow(0, 0, 2, n, false);
    p.arrow(0, 0, -n, 2);
    p.line(2, n, 2, 0, 'dash');
    p.dot(0, 0, true);
    return p.result(
      `横から見た B の (y, z) = ${pair(2, n)}`,
      `垂直な矢印の (y, z) = ${pair(-n, 2)}`,
    );
  },
  normal(n: number) {
    const p = plot(-5, -2, 29, 'yz');
    p.arrow(0, 0, 2, 1, false);
    p.arrow(0, 0, -n, 2 * n);
    p.path(
      [
        [0, 0],
        [0.4, 0.2],
        [0.2, 0.6],
        [-0.2, 0.4],
      ],
      'dash',
    );
    return p.result(
      `A の長さ ${n} ・ 外積 (0, ${-n}, ${2 * n})`,
      n ? 'B との内積は 0' : '外積もゼロ。垂直の向きは選べない',
    );
  },
  road(n: number) {
    const p = plot(-1, -1, 29);
    p.line(-1, 1, 8, 5.5, 'dash');
    p.arrow(1, 2, 5, 4, false);
    p.dot(1, 2, true);
    p.arrow(1, 2, 3, n);
    return p.result(
      `始点 (1, 2) ・ 標識 ${pair(3, n)}`,
      `道から標識への回り方を示す数 ${4 * (n - 2) - 4}`,
    );
  },
  tilted(n: number) {
    const p = plot(-5, -4, 30, 'xz');
    p.arrow(0, 0, 1, 1, false);
    p.arrow(0, 0, -n, n);
    p.dot(0, 0, true);
    return p.result(`B = (0, ${n}, 0)`, n ? `法線 (${-n}, 0, ${n})` : '面なし');
  },
  // 親子の変換とその逆
  parent(n: number) {
    const p = plot(-2, -1, 26);
    p.box(n - 1, 1, 4, 3);
    p.dot(n, 2, true);
    p.arrow(n, 2, n + 2, 3);
    p.arrow(0, 0, n, 2, false);
    return p.result(`台の原点 ${pair(n, 2)} ・ 台では (2, 1)`, `全体での先端 ${pair(n + 2, 3)}`);
  },
  scale(n: number) {
    const p = plot(-2, -2, 30);
    p.box(0, 0, 2, 1);
    p.box(0, 0, 2 * n, n, true);
    p.arrow(0, 0, 2 * n, n);
    return p.result(
      `(2, 1) → ${pair(2 * n, n)}`,
      n ? `辺は ${n} 倍、面積は ${n * n} 倍` : '全ての点が原点に集まる',
    );
  },
  stages(n: number) {
    const p = plot(-4, -1, 26);
    const points: Point[] = [
      [2, 1],
      [4, 2],
      [-2, 4],
      [3, 5],
    ];
    const [x, y] = points[n];
    for (const [u, v] of points.slice(0, n)) p.dot(u, v, true);
    if (n === 3) p.arrow(0, 0, 5, 1, false);
    p.arrow(n === 3 ? 5 : 0, n === 3 ? 1 : 0, x, y);
    return p.result(['部品の座標', '2倍', '左に90度', '原点を (5, 1) へ'][n], `先端 ${pair(x, y)}`);
  },
  basis(n: number) {
    const p = plot(-1, -1, 26);
    p.dot(5, 1, true);
    for (let i = 0; i < n; i++) p.arrow(5, 1 + 2 * i, 5, 3 + 2 * i, false);
    p.arrow(5, 1 + 2 * n, 3, 1 + 2 * n);
    p.path(
      [
        [5, 1],
        [3, 1],
        [3, 1 + 2 * n],
      ],
      'dash',
    );
    return p.result(`部品 (${n}, 1) ・ 上へ ${2 * n}、左へ 2`, `全体 ${pair(3, 1 + 2 * n)}`);
  },
  reverse(n: number) {
    const p = plot(-4, -2, 28);
    const [x, y] = [
      [3, 5],
      [-2, 4],
      [4, 2],
      [2, 1],
    ][n];
    p.arrow(0, 0, x, y);
    p.dot(3, 5, true);
    p.line(3, 5, -2, 4, 'dash');
    return p.result(['出発', '移動を戻す', '右に90度', '倍率で割る'][n], `今の座標 ${pair(x, y)}`);
  },
  sequence(n: number) {
    const p = plot(-3, -1, 26);
    p.path(
      [
        [1, 0],
        [1 + n, 0],
        [0, 1 + n],
      ],
      'dash',
    );
    p.arrow(0, 0, 0, 1 + n, false);
    p.arrow(0, 1, n, 1);
    p.dot(n, 1);
    p.dot(0, 1 + n, true);
    return p.result(`○ 右へ移動して回す ${pair(0, 1 + n)}`, `● 回して右へ移動 ${pair(n, 1)}`);
  },
  joint(n: number) {
    const p = plot(-1, -1, 28);
    p.arrow(0, 0, 4, 3, false);
    p.arrow(4, 3, 4 - n, 4);
    p.arrow(4, 3, 4, 4, false);
    p.line(4, 4, 4 - n, 4, 'dash');
    return p.result(`親から見た子 (1, ${n})`, `親が左に90度回ると ${pair(4 - n, 4)}`);
  },
  grid(n: number) {
    const p = plot(-1, -2, 26);
    for (let i = -1; i <= 2; i++) for (let j = -1; j <= 1; j++) p.dot(5 - 2 * j, 1 + 2 * i, true);
    p.line(5, 1, n, 1, 'dash');
    p.arrow(n, 1, n, 3);
    p.dot(n, 3);
    return p.result(`全体 ${pair(n, 3)}`, `部品 ${pair(1, (5 - n) / 2)}`);
  },
  // 円の縁と、回転中の向き
  wheel(n: number) {
    const p = dial();
    needle(p, n, 3);
    needle(p, wrap(n), 2, false);
    return p.result(`入力 ${n}° ・ 余り ${n % 360}°`, `0 以上に直すと ${wrap(n)}°`);
  },
  shortest(n: number) {
    const p = dial(),
      d = delta(350, n);
    needle(p, 350, 3, false);
    needle(p, n, 3);
    arc(p, 350, d, 2.4);
    return p.result(`350° からの差 ${n - 350}°`, `短い側 ${d}°`);
  },
  halfway(n: number) {
    const p = dial(),
      a = 350 - (340 * n) / 4,
      b = wrap(350 + (20 * n) / 4);
    arc(p, 350, (-340 * n) / 4, 3);
    arc(p, 350, (20 * n) / 4, 2);
    needle(p, a, 3, false);
    needle(p, b, 2);
    return p.result(`長い針 ・ 数を直接混ぜると ${a}°`, `短い針 ・ 差を使うと ${b}°`);
  },
  unitAngle(n: number) {
    const p = dial();
    needle(p, n, 3);
    arc(p, 0, n, 3);
    const x = Math.cos(rad(n)),
      y = Math.sin(rad(n));
    p.path(
      [
        [3 * x, 3 * y],
        [3 * x, 0],
        [0, 0],
      ],
      'dash',
    );
    return p.result(`弧の長さ ÷ 半径 ≈ ${num(rad(n))}`, `半径 1 なら先端 ${pair(x, y)}`);
  },
  bank(n: number) {
    const p = dial();
    const x = 2.8 * Math.cos(rad(n)),
      y = 2.8 * Math.sin(rad(n));
    p.line(-x, -y, x, y);
    p.arrow(0, 0, -y * 0.7, x * 0.7);
    p.circle(0, 0, 0.36, false);
    p.dot(0, 0);
    return p.result('点は正面 +z。横棒は両翼', `機体の上は ${pair(-y / 2.8, x / 2.8)}`);
  },
  halfAngle(n: number) {
    const p = dial();
    needle(p, n, 3, false);
    needle(p, n / 2, 2);
    return p.result(
      `長い針 ${n}° ・ 短い針 ${n / 2}°`,
      `(w, z) ≈ ${pair(Math.cos(rad(n / 2)), Math.sin(rad(n / 2)))}`,
    );
  },
  opposite(n: number) {
    const p = dial();
    const a = 1 - (2 * n) / 4;
    p.line(-3, 0, 3, 0, 'dash');
    p.dot(-3, 0, true);
    p.dot(3, 0, true);
    p.dot(a * 3, 0);
    return p.result(
      `直線上で混ぜると (${a}, 0)`,
      a ? `長さ ${Math.abs(a)}` : '長さ 0。向きに戻せない',
    );
  },
  limited(n: number) {
    const p = dial();
    const d = delta(20, n),
      step = clamp(d, -25, 25);
    needle(p, 20, 2, false);
    needle(p, n, 3, false);
    arc(p, 20, step, 2.5);
    needle(p, 20 + step, 2.5);
    return p.result(`短い差 ${d}° ・ 1回分 ${step}°`, `次の向き ${wrap(20 + step)}°`);
  },
  // 接触、候補とすり抜け
  boxes(n: number) {
    const p = plot(-1, -1, 28);
    p.box(1, 1, 3, 2);
    p.box(n, 2, 2, 2, true);
    p.line(1, 0, 4, 0);
    p.line(n, 0.4, n + 2, 0.4, 'main');
    return p.result(
      `横 1〜4 と ${n}〜${n + 2}`,
      n > 4 ? '横に隙間' : n === 4 ? '辺で接触' : '重なりあり',
    );
  },
  vertical(n: number) {
    const p = plot(-2, -1, 26);
    p.box(1, 1, 3, 2);
    p.box(3, n, 2, 2, true);
    p.line(0, 1, 0, 3);
    p.line(-0.5, n, -0.5, n + 2, 'main');
    return p.result(
      '横は 3〜4 で重なる',
      n > 3 ? '縦に隙間' : n === 3 ? '縦は 3 で接触' : '縦も重なる',
    );
  },
  circles(n: number) {
    const p = plot(-4, -3, 20);
    p.circle(0, 0, 2, false);
    p.circle(3, 4, n);
    p.arrow(0, 0, 1.2, 1.6, false);
    p.arrow(3, 4, 3 - 0.6 * n, 4 - 0.8 * n);
    p.line(0, 0, 3, 4, 'dash');
    return p.result(
      `中心間 5 ・ 半径の和 ${2 + n}`,
      n < 3 ? '離れる' : n === 3 ? '一点で接触' : '重なりあり',
    );
  },
  closest(n: number) {
    const p = plot(-2, -1, 26);
    const x = clamp(n, 1, 4);
    p.box(1, 1, 3, 2);
    p.dot(n, 4, true);
    p.arrow(n, 4, x, 3);
    p.line(n, 4, n, 0, 'dash');
    p.dot(x, 3);
    return p.result(
      `中心 ${pair(n, 4)} → 最近点 ${pair(x, 3)}`,
      `差 ${pair(n - x, 1)} ・ 距離の2乗 ${(n - x) ** 2 + 1}`,
    );
  },
  corner(n: number) {
    const p = plot(-1, -1, 25);
    const y = clamp(n, 1, 3);
    p.box(1, 1, 3, 2);
    p.box(4, n - 2, 4, 4, true);
    p.circle(6, n, 2);
    p.line(6, n, 4, y, 'dash');
    p.dot(4, y);
    p.dot(6, n, true);
    const d = 4 + (n - y) ** 2;
    return p.result(`四角どうしは候補 ・ 距離の2乗 ${d}`, d > 4 ? '円は離れる' : '円も接触');
  },
  broad(n: number) {
    const p = plot(-1, -1, 22);
    p.box(1, 1, 3, 2);
    p.box(n - 2, 0, 4, 4, true);
    p.circle(n, 2, 2);
    p.line(4, 3, 4, 7, 'dash');
    return p.result(`円を囲む箱の左端 ${n - 2}`, n > 6 ? '4 より大きいので候補外' : '候補に残す');
  },
  sweep(n: number) {
    const p = plot(-1, -4, 24);
    p.line(5, -3, 5, 3);
    p.line(1, 0, 9, 0, 'dash');
    p.circle(1, 0, 1, false);
    p.circle(9, 0, 1, false);
    p.circle(1 + n, 0, 1);
    p.label(5, 3.4, '壁');
    return p.result(
      `時刻 ${n}/8 ・ 中心 x = ${1 + n}`,
      Math.abs(n - 4) <= 1 ? '壁に触れている' : '壁から離れている',
    );
  },
  edge(n: number) {
    const p = plot(-1, -1, 28);
    p.box(2, 2, 3, 2);
    p.circle(1, n, 1);
    p.dot(1, n, true);
    const y = clamp(n, 2, 4);
    p.line(1, n, 2, y);
    p.dot(2, y);
    return p.result(`最近点 ${pair(2, y)}`, `距離の2乗 ${1 + (n - y) ** 2} ・ 半径の2乗 1`);
  },
  // 上からの配置と、画面上の位置
  eye(n: number) {
    const p = plot(-1, -1, 25, 'xz');
    p.arrow(2, n, 4, 7);
    p.arrow(2, n, 2, n + 1, false);
    p.dot(2, n, true);
    p.path(
      [
        [2, n],
        [4, n],
        [4, 7],
      ],
      'dash',
    );
    return p.result(`世界の点 (4, 2, 7) ・ 目 (2, 1, ${n})`, `カメラから (2, 1, ${7 - n})`);
  },
  look(n: number) {
    const p = plot(-5, -3, 26, 'xz');
    const a = rad(n),
      c = Math.cos(a),
      s = Math.sin(a);
    const x = 2 * c - 4 * s,
      z = 2 * s + 4 * c;
    p.arrow(0, 0, s * 2, c * 2, false);
    p.arrow(0, 0, c * 2, -s * 2);
    p.path(
      [
        [0, 0],
        [s * z, c * z],
        [2, 4],
        [c * x, -s * x],
        [0, 0],
      ],
      'dash',
    );
    p.dot(2, 4);
    return p.result(
      `右への量 ${num(x)} ・ 奥行き ${num(z)}`,
      '長さ 2 の矢印は正面と右。点は動かない',
    );
  },
  parallel(n: number) {
    const p = plot(-5, -1, 24, 'xz');
    p.line(-4, 0, 4, 0);
    p.line(1.5, n, 2.5, n, 'main');
    for (const x of [1.5, 2.5]) p.arrow(x, n, x, 0, false);
    p.line(1.5, 0, 2.5, 0, 'main');
    return p.result(`奥行き ${n} ・ 1単位を 30 に固定`, '中央から右へ 60 ・ 幅 30');
  },
  rays(n: number) {
    const p = plot(-4, -1, 24, 'xz');
    p.line(-3, 1, 4, 1);
    p.dot(0, 0, true);
    p.line(1.5, n, 2.5, n, 'main');
    for (const x of [1.5, 2.5]) {
      p.line(0, 0, x, n);
      p.dot(x / n, 1);
    }
    return p.result(
      `奥行き 1 での中心 x = ${num(2 / n)}`,
      `画面で右へ ${num(240 / n)} ・ 幅 ${num(120 / n)}`,
    );
  },
  framing(n: number) {
    const p = screen();
    const u = 160 + 240 / n,
      w = 120 / n;
    p.box(u - w / 2, -90 - w / 2, w, w, true);
    p.dot(u, -90);
    return p.result(`中心 ${pair(u, 90)} ・ 幅 ${num(w)}`, '同じ大きさの正方形を奥へ動かす');
  },
  height(n: number) {
    const p = screen();
    const v = 90 - 30 * n;
    p.path(
      [
        [160, -90],
        [220, -90],
        [220, -v],
      ],
      'dash',
    );
    p.dot(220, -v);
    return p.result(`右へ 60 ・ 上へ ${30 * n}`, `画面 ${pair(220, v)}`);
  },
  depth(n: number) {
    const p = plot(-6, -2, 20, 'xz');
    p.line(-5, 1, 5, 1);
    p.line(-5, 8, 5, 8);
    p.arrow(0, 0, 0, 1, false);
    p.label(-3, 1.6, '近い端');
    p.label(-3, 8.6, '遠い端');
    p.dot(2, n);
    return p.result(
      `奥行き ${n} ・ 採用は 1〜8`,
      n < 1 || n > 8 ? '割らずに除外' : `投影へ進む。横は ${num(160 + 240 / n)}`,
    );
  },
  border(n: number) {
    const p = screen(),
      u = 160 + 40 * n;
    p.arrow(160, -90, u, -90);
    p.dot(u, -90);
    return p.result(`画面 ${pair(u, 90)}`, u >= 0 && u < 320 ? '横は範囲内' : '横は範囲外');
  },
  lamps(n: number) {
    const p = screen(),
      kept: [string, number][] = [];
    for (const [id, x, y, wz] of [
      ['A', 2, 1, 7],
      ['B', 1, 0, 5],
      ['C', 4, 0, 6],
      ['D', 0, 0, 3],
    ] as const) {
      const z = wz - n;
      if (z < 1 || z > 8) continue;
      const u = 160 + (120 * x) / z,
        v = 90 - (120 * y) / z;
      if (u < 0 || u >= 320 || v < 0 || v >= 180) continue;
      kept.push([id, z]);
      p.dot(u, -v);
      p.label(u, -v + (id === 'B' ? -23 : 23), id);
    }
    kept.sort((a, b) => a[1] - b[1]);
    return p.result(
      `手前から ${kept.map(([id]) => id).join(' → ') || 'なし'}`,
      `採用 ${kept[0]?.[0] ?? 'なし'}`,
    );
  },
};

type Plot = ReturnType<typeof plot>;
function dial() {
  const p = plot(-5, -4, 30, '');
  p.circle(0, 0, 3, false);
  p.line(-3, 0, 3, 0, 'dash');
  p.line(0, -3, 0, 3, 'dash');
  p.label(3.8, 0, '0°');
  p.label(0, 3.55, '90°');
  p.label(-4, 0, '180°');
  p.label(0, -3.55, '270°');
  return p;
}
function needle(p: Plot, a: number, r: number, main = true) {
  p.arrow(0, 0, r * Math.cos(rad(a)), r * Math.sin(rad(a)), main);
}
function arc(p: Plot, start: number, degrees: number, r: number) {
  const count = Math.ceil(Math.abs(degrees) / 5);
  for (let i = 0; i < count; i++) {
    const a = rad(start + (degrees * i) / count),
      b = rad(start + (degrees * (i + 1)) / count);
    p.line(r * Math.cos(a), r * Math.sin(a), r * Math.cos(b), r * Math.sin(b), 'main');
  }
}
function screen() {
  const p = plot(-55, -262, 0.7, '');
  p.box(0, -180, 320, 180);
  p.line(160, 0, 160, -180, 'dash');
  p.line(0, -90, 320, -90, 'dash');
  p.label(10, 35, '0');
  p.label(320, 35, '320');
  p.label(160, 35, 'u →');
  p.label(-26, -90, 'v↓');
  p.label(0, -210, '180');
  p.dot(160, -90, true);
  return p;
}
