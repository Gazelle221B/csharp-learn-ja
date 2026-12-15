type Value = number | null;
type Band = {
  title: string;
  values: Value[];
  labels?: string[];
  active?: number[];
  limit?: number;
  max?: number;
};
const ink = 'currentColor';
const accent = 'var(--sl-color-text-accent)';
const text = (x: number, y: number, s: string | number) =>
  `<text x="${x}" y="${y}" font-size="15" text-anchor="middle" fill="currentColor">${s}</text>`;
const line = (x: number, y: number, endX: number, endY: number, style = '') =>
  `<line x1="${x}" y1="${y}" x2="${endX}" y2="${endY}" stroke="currentColor" ${style}/>`;
const fmt = (v: number) => Number(v.toFixed(3));
const seq = (length: number) => Array.from({ length }, (_, i) => i);
const flag = (v: boolean) => (v ? 1 : 0);
const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
const fixed = (n: number) => n.toFixed(1);

// 上下で同じ列を見比べられるように、負の棒にも専用の領域を残す。
function band({ title, values, labels, active = [], limit, max }: Band, top: number) {
  const span = 292 / values.length;
  const negative = values.some((v) => v !== null && v < 0);
  const zero = top + (negative ? 64 : 86);
  const scale =
    (negative ? 29 : 54) / (max ?? Math.max(1, ...values.map((v) => Math.abs(v ?? 0)), limit ?? 0));
  let svg = text(150, top + 18, title) + line(4, zero, 296, zero);
  const descriptions: string[] = [];
  values.forEach((v, i) => {
    const x = 4 + (i + 0.5) * span;
    const mark = active.includes(i);
    const label = labels?.[i] ?? String(i);
    descriptions.push(`${label} は ${v ?? 'なし'}${mark ? '（選択）' : ''}`);
    if (mark) {
      svg += `<rect x="${x - span / 2 + 2}" y="${top + 27}" width="${span - 4}" height="118" rx="5" fill="none" stroke="${accent}" stroke-width="2"/>`;
    }
    if (v !== null) {
      const y = zero - scale * v;
      svg += `<rect x="${x - span * 0.24}" y="${Math.min(zero, y)}" width="${span * 0.48}" height="${Math.max(1, Math.abs(y - zero))}" fill="${mark ? accent : ink}" fill-opacity=".66"/>`;
    } else {
      svg += line(x - 7, zero - 17, x + 7, zero - 3) + line(x - 7, zero - 3, x + 7, zero - 17);
    }
    svg += text(x, top + 112, v === null ? '―' : fmt(v)) + text(x, top + 136, label);
  });
  if (limit !== undefined) {
    const y = zero - limit * scale;
    svg += line(3, y, 297, y, 'stroke-dasharray="4 3" stroke-width="2"');
  }
  return { svg, alt: title + '。' + descriptions.join('、') + '。' };
}

function compare(a: Band, b: Band, reading: string) {
  const first = band(a, 0),
    second = band(b, 150);
  return { svg: first.svg + second.svg, alt: first.alt + second.alt, reading };
}

const times = (length: number, step = 10) => seq(length).map((i) => String(i * step));
const pulse = [2, 8, 2, 8, 2, 8];
const light = [2, 0, null, 8, 2];
const wave = [3, -3, 1, -1, 0, 0];
const levels = [3, 5, 4, 5, 6, 4, 3];
const notes = [0, 0, 6, 6, 6, 0];
const scores = [13, 9, 11, 4, 10, 6];
const truth = [1, 1, 0, 0, 1, 0];

function dial(title: string, deg: number, top: number) {
  const point = (angle: number, length: number) => {
    const rad = (angle * Math.PI) / 180;
    return [150 + length * Math.sin(rad), top + 121 - length * Math.cos(rad)] as const;
  };
  let svg = text(150, top + 18, title);
  for (let i = -90; i <= 90; i += 10) {
    const [x, y] = point(i, 70);
    const [u, v] = point(i, i % 30 === 0 ? 57 : 64);
    svg += line(x, y, u, v);
  }
  const [x, y] = point(deg, 70);
  svg += line(150, top + 121, x, y, 'stroke-width="4"');
  svg += `<circle cx="${x}" cy="${y}" r="5" fill="${accent}"/>`;
  return (
    svg +
    text(39, top + 123, '−90°') +
    text(260, top + 123, '+90°') +
    text(150, top + 41, '0') +
    text(150, top + 143, `${deg}°`)
  );
}
function pair(a: string, x: number, b: string, y: number, reading: string) {
  return { svg: dial(a, x, 0) + dial(b, y, 150), alt: `${a} ${x} 度。${b} ${y} 度。`, reading };
}

export const views = {
  interval(i: number) {
    const gaps = [null, 10, 20, 10];
    return compare(
      { title: '記録時刻（ms）／ 下は番号', values: [0, 10, 30, 40], active: [i - 1, i] },
      { title: '直前からの間隔（ms）', values: gaps, active: [i] },
      `番号 ${i - 1} から ${i} へ。${gaps[i]} ms は予定の ${gaps[i]! / 10} 区間分です。`,
    );
  },
  missing(n: number) {
    const kept = light.slice(0, n).filter((v): v is number => v !== null);
    return compare(
      { title: '明るさ ／ 下は時刻（ms）', values: light, labels: times(5), active: [n - 1] },
      { title: '平均に入る値 ／ 下は通し番号', values: kept, max: 8 },
      `計 ${sum(kept)} ÷ ${kept.length} 件。平均は ${fmt(sum(kept) / kept.length)} です。`,
    );
  },
  stride(k: number) {
    const active = seq(6).filter((i) => i % k === 0);
    return compare(
      { title: '元の明るさ ／ 時刻（ms）', values: pulse, labels: times(6), active },
      {
        title: '選んだ標本 ／ 時刻（ms）',
        values: pulse.map((v, i) => (i % k ? null : v)),
        labels: times(6),
      },
      `${k * 10} ms ごとに読むと ${active.map((i) => pulse[i]).join('、')}。`,
    );
  },
  phase(start: number) {
    const active = seq(6).filter((i) => i % 2 === start);
    return compare(
      { title: '点滅 ／ 時刻（ms）', values: pulse, labels: times(6), active },
      { title: '記録した順に詰めた値', values: active.map((i) => pulse[i]), max: 8 },
      `最初を ${start * 10} ms にすると、毎回 ${pulse[start]} を拾います。`,
    );
  },
  lost(k: number) {
    const active = [0, k];
    const labels = times(6, 20);
    return compare(
      { title: '予定の印 ／ 時刻（ms）', values: seq(6).map(() => 1), active, labels },
      { title: '両端の間で抜けた印', values: seq(6).map((i) => flag(i > 0 && i < k)), labels },
      `${20 * k} ms を ${k} 区間に分けると、内側は ${k - 1} 点です。`,
    );
  },
  window(start: number) {
    const active = seq(4).map((i) => i + start);
    const squares = wave.map((v) => v * v);
    return compare(
      { title: '波の上下 ／ 標本番号', values: wave, active },
      {
        title: '窓の中だけ二乗',
        values: squares.map((v, i) => (active.includes(i) ? v : null)),
        max: 9,
      },
      `二乗の計 ${sum(squares.slice(start, start + 4))} ÷ 4 = ${sum(squares.slice(start, start + 4)) / 4}。`,
    );
  },
  cancel(v: number) {
    return compare(
      { title: '反対向きの振れ', values: [v, -v], max: 5, labels: ['前', '後'] },
      { title: '二乗した振れ', values: [v * v, v * v], max: 25, labels: ['前', '後'] },
      `平均は 0。二乗平均は ${v * v} です。`,
    );
  },
  lamp(off: number) {
    let on = false;
    const bits = levels.map((v) => {
      if (v >= 5) on = true;
      if (v <= off) on = false;
      return flag(on);
    });
    return compare(
      { title: '強さ ／ 破線は点灯の境目 5', values: levels, limit: 5 },
      { title: '表示 ／ 1 は点灯、0 は消灯', values: bits, active: [2, 5] },
      `点灯から消灯に変わるのは ${bits.filter((b, i) => !b && bits[i - 1]).length} 回です。`,
    );
  },
  smooth(w: number) {
    const means = notes.map((_, i) => (i < w - 1 ? null : sum(notes.slice(i - w + 1, i + 1)) / w));
    return compare(
      { title: '強さ ／ 破線は 4', values: notes, limit: 4, active: [2] },
      {
        title: '直近の平均 ／ 破線は 4',
        values: means,
        limit: 4,
        max: 6,
        active: [means.findIndex((v) => v !== null && v >= 4)],
      },
      `最初の点灯は番号 ${means.findIndex((v) => v !== null && v >= 4)}。元の強さは番号 2 で上がりました。`,
    );
  },
  peak(start: number) {
    const values = [1, -4, 2, -1, 3];
    const active = [start, start + 1, start + 2];
    const abs = values.map(Math.abs);
    const best = Math.max(...abs.slice(start, start + 3));
    return compare(
      { title: '3 個の窓 ／ 標本番号', values, active },
      {
        title: '0 からの距離 ／ 枠は窓内の最大',
        values: abs,
        active: active.filter((i) => abs[i] === best),
      },
      `この窓の振れの最大は ${best} です。`,
    );
  },
  home(raw: number) {
    return pair(
      '目盛りをそのまま度と読んだ場合',
      raw,
      '台の正面を 0 度にそろえる',
      raw - 40,
      `目盛り ${raw} − 40 = ${raw - 40} 度。上の針は常に 40 度先です。`,
    );
  },
  mirror(raw: number) {
    return pair(
      '羽の目盛りが増える向き',
      raw - 100,
      '上向きが正の表示',
      100 - raw,
      `1 目盛りを仮に 1 度とすると、符号を反転して ${100 - raw} 度です。`,
    );
  },
  scale(raw: number) {
    return pair(
      '1 目盛りを 1 度とした羽',
      100 - raw,
      '1 目盛りが 2 度の羽',
      (100 - raw) * 2,
      `目盛り ${raw}。表示の差は ${100 - raw} 度です。`,
    );
  },
  axes(i: number) {
    const raw = [
      [40, 100],
      [60, 100],
      [40, 90],
      [60, 90],
    ][i];
    return pair(
      '台 ／ 正は右旋回',
      raw[0] - 40,
      '羽 ／ 正は上げる向き',
      (100 - raw[1]) * 2,
      `台の目盛り ${raw[0]}、羽の目盛り ${raw[1]}。別々の軸に割り当てます。`,
    );
  },
  witness(raw: number) {
    const expected = (100 - raw) * 2;
    return pair(
      '見本の羽',
      expected,
      '符号が逆の表示',
      -expected,
      `目盛り ${raw}。表示 − 見本 = ${-2 * expected} 度。元への往復だけでは区別できません。`,
    );
  },
  origin(offset: number) {
    // 会場の 240～360 cm を、上下とも同じ目盛りに重ねる。
    const target = 300;
    function row(title: string, y: number, origin: number) {
      const head = origin + offset;
      const x = (cm: number) => 150 + 2 * (cm - target);
      let svg = text(150, y + 21, title) + line(30, y + 72, 270, y + 72);
      for (let cm = 240; cm <= 360; cm += 10) {
        svg += line(x(cm), y + 68, x(cm), y + 76);
        if (cm % 60 === 0) svg += text(x(cm), y + 112, cm);
      }
      svg += line(150, y + 30, 150, y + 93, 'stroke-dasharray="3 3"')
        + line(x(origin), y + 49, x(origin), y + 72)
        + `<rect x="${x(origin) - 7}" y="${y + 38}" width="14" height="14" fill="${ink}"/>`
        + line(x(head), y + 72, x(head), y + 86)
        + `<circle cx="${x(head)}" cy="${y + 86}" r="6" fill="${accent}"/>`
        + text(150, y + 135, `■ 原点 ${origin}　 ● 頭 ${head} cm`);
      return { svg, alt: `${title}。原点は ${origin}、頭は ${head} cm。` };
    }
    const same = row('原点を 300 cm に置く', 0, target);
    const corrected = row('頭を 300 cm に合わせる', 150, target - offset);
    return {
      svg: same.svg + corrected.svg,
      alt: same.alt + corrected.alt,
      reading: offset === 0 ? 'ずれが 0 のときだけ、どちらの方法でも頭が目標に合います。'
        : `頭が原点より${offset > 0 ? '右' : '左'}に ${Math.abs(offset)} cm。原点を ${target - offset} cm に置くと、頭が目標に合います。`,
    };
  },
  clocks(offset: number) {
    const stamps = [100, 120, 140];
    return compare(
      { title: '記録時計（ms）／ 下は角度', values: stamps, labels: ['0°', '20°', '60°'] },
      {
        title: '再生時計（ms）／ 下は角度',
        values: stamps.map((t) => t - offset),
        labels: ['0°', '20°', '60°'],
        max: 60,
      },
      `先頭は ${100 - offset} ms。隣との間隔はどちらも 20 ms のままです。`,
    );
  },
  fresh(n: number) {
    const samples = [20, 0, 40, 40];
    const active = [n - 1];
    const keep = samples.map((_, i) => (i < n ? Math.max(...samples.slice(0, i + 1)) : null));
    const take = n === 1 || samples[n - 1] > keep[n - 2]!;
    return compare(
      { title: '読んだ時刻印（ms）／ 読んだ順', values: samples, active },
      { title: '表示に使う時刻（ms）', values: keep, max: 40, active },
      `${samples[n - 1]} ms を${take ? '採用' : '保留'}。表示は ${keep[n - 1]} ms です。`,
    );
  },
  blend(t: number) {
    const angle = 20 + (t - 20) * 2;
    return pair(
      '直前の記録を保つ',
      t === 40 ? 60 : 20,
      '一定の速さでつなぐ',
      angle,
      `区間の ${(t - 20) * 5}% を進み、補間した角度は ${angle} 度です。`,
    );
  },
  age(now: number) {
    const samples = [5, 20, 30, 35];
    const ages = samples.map((t) => now - t);
    const active = seq(4).filter((i) => ages[i] >= 0 && ages[i] <= 10);
    return compare(
      { title: '標本の時刻（ms）', values: samples, active },
      { title: '何 ms 前か ／ 下は標本の時刻', values: ages, labels: samples.map(String), active },
      `${now} ms の時点で 0〜10 ms 前の標本は ${active.length} 件です。`,
    );
  },
  seek(t: number) {
    const values = [0, 10, 20, 40, 60];
    const active = [t / 10];
    return compare(
      {
        title: '記録の角度 ／ 時刻（ms）',
        values: [0, null, 20, null, 60],
        labels: times(5),
        active: t <= 20 ? [0, 2] : [2, 4],
      },
      { title: '再生の角度 ／ 時刻（ms）', values, labels: times(5), active },
      `${t} ms で ${values[t / 10]} 度。使った区間は ${t <= 20 ? '0〜20' : '20〜40'} ms です。`,
    );
  },
  pixel(p: number) {
    const red = [255, 0, 0, 51, 102, 204];
    const y = Math.floor(p / 3),
      x = p % 3;
    let svg = text(150, 18, '赤の強さ ／ 左上から行ごとに読む');
    red.forEach((v, i) => {
      const cx = 56 + (i % 3) * 94,
        cy = 48 + Math.floor(i / 3) * 47;
      svg += `<rect x="${cx - 41}" y="${cy - 20}" width="82" height="40" rx="4" fill="rgb(${v},0,0)" fill-opacity=".23" stroke="${i === p ? accent : ink}" stroke-width="${i === p ? 4 : 1}"/>`;
      svg += text(cx, cy + 5, v);
    });
    const flat = band({ title: '一列の配列 ／ 下は番号', values: red, active: [p] }, 150);
    return {
      svg: svg + flat.svg,
      alt: `2 行 3 列の赤。${flat.alt}`,
      reading: `行 ${y} × 3 ＋ 列 ${x} = 番号 ${p}。赤は ${red[p]} です。`,
    };
  },
  planes(i: number) {
    const values = [255, 0, 0, 0, 51, 204];
    const order = [0, 3, 1, 4, 2, 5];
    const labels = ['赤0', '緑0', '青0', '赤1', '緑1', '青1'];
    const dest = order.indexOf(i);
    return compare(
      { title: '画素ごと ／ 数字は画素番号', values, labels, active: [i] },
      {
        title: '色ごと ／ 数字は画素番号',
        values: order.map((j) => values[j]),
        labels: order.map((j) => labels[j]),
        active: [dest],
      },
      `${labels[i]} を番号 ${i} から ${dest} へ移します。値は ${values[i]} のままです。`,
    );
  },
  normalize(v: number) {
    return compare(
      { title: '0〜255 の強さ', values: [0, v, 255], labels: ['最小', '選択', '最大'], active: [1] },
      {
        title: '0〜1 に直した強さ',
        values: [0, v / 255, 1],
        labels: ['最小', '選択', '最大'],
        active: [1],
      },
      `${v} ÷ 255 = ${v / 255}。整数同士の割り算では ${Math.floor(v / 255)} です。`,
    );
  },
  colors(i: number) {
    const bgr = [102, 51, 204, 255, 0, 51];
    const dest = 3 * Math.floor(i / 3) + 2 - (i % 3);
    return compare(
      {
        title: '元の BGR ／ 数字は画素番号',
        values: bgr,
        labels: ['青0', '緑0', '赤0', '青1', '緑1', '赤1'],
        active: [i],
      },
      {
        title: '渡す RGB ／ 数字は画素番号',
        values: [204, 51, 102, 51, 0, 255],
        labels: ['赤0', '緑0', '青0', '赤1', '緑1', '青1'],
        active: [dest],
      },
      `入力の番号 ${i} は並べ替え後の ${dest}。255 で割ると ${bgr[i] / 255} です。`,
    );
  },
  flip(i: number) {
    const red = [255, 0, 0, 51, 102, 204];
    const swap = [3, 4, 5, 0, 1, 2];
    return compare(
      {
        title: '上の行から ／ 下は列と行の位置',
        values: red,
        labels: ['左上', '中上', '右上', '左下', '中下', '右下'],
        active: [i],
      },
      { title: '下の行から ／ 下は配列番号', values: swap.map((j) => red[j]), active: [swap[i]] },
      `行を逆に読むと番号 ${i} は ${swap[i]} へ。列番号は ${i % 3} のままです。`,
    );
  },
  terms(n: number) {
    const terms = [0.1, 1.6, -0.4],
      labels = ['初期値', '赤の分', '青の分'];
    const active = [n];
    const totals = terms.map((_, i) => (i <= n ? fmt(sum(terms.slice(0, i + 1))) : null));
    return compare(
      { title: '足す量', values: terms, labels, active },
      { title: 'ここまでの得点', values: totals, labels, active, max: 1.7 },
      `${labels[n]}を含めた得点は ${totals[n]} です。`,
    );
  },
  weight(w: number) {
    const labels = ['赤', '青', '初期値'];
    const values = [1.6, fmt(0.4 * w), 0.1];
    return compare(
      { title: '重みを掛ける前', values: [0.8, 0.4, 0.1], labels, active: [1] },
      { title: '得点に加える量', values, labels, active: [1] },
      `青の分は ${values[1]}。合計は ${fmt(sum(values))} です。`,
    );
  },
  classify(n: number) {
    const values = [1.3, 1, 0.4],
      labels = ['札 0', '札 1', '札 2'];
    const bits = values.map((v) => flag(v >= n / 10));
    return compare(
      { title: `得点 ／ 破線は ${fixed(n / 10)}`, values, labels, limit: n / 10, max: 1.5 },
      { title: '夕焼けなら 1', values: bits, labels },
      `境目 ${fixed(n / 10)} 以上は ${sum(bits)} 枚です。`,
    );
  },
  angle(n: number) {
    return pair(
      '赤の分だけで予測',
      4 * n,
      '基準の −10 度を加えた予測',
      4 * n - 10,
      `赤 ${fixed(n / 10)} の予測は ${4 * n - 10} 度。正解の角度はまだ見ていません。`,
    );
  },
  train(w: number) {
    const predicted = [-10, w / 2 - 10, w - 10];
    const actual = [-10, 10, 30],
      labels = ['赤 0', '赤 0.5', '赤 1'];
    const error = actual.map((v, i) => Math.abs(predicted[i] - v));
    return compare(
      { title: '重みの候補で予測した角度', values: predicted, labels, max: 50 },
      { title: '見本とのずれの大きさ（度）', values: error, labels, max: 20 },
      `3 枚のずれの合計は ${sum(error)} 度。見本は −10、10、30 度です。`,
    );
  },
  cases(i: number) {
    const guess = scores.map((v) => flag(v >= 10));
    const name = guess[i] === truth[i] ? '正解' : guess[i] ? '誤検出' : '見逃し';
    return compare(
      { title: '正解札 ／ 夕焼けは 1', values: truth, active: [i] },
      { title: '予測 ／ 夕焼けは 1', values: guess, active: [i] },
      `札 ${i} は得点 ${fixed(scores[i] / 10)}。${name}です。`,
    );
  },
  matrix(t: number) {
    const counts = [0, 0, 0, 0];
    scores.forEach((v, i) => counts[2 * (1 - truth[i]) + flag(v < t)]++);
    return compare(
      {
        title: '正解札が夕焼けの 3 枚',
        values: counts.slice(0, 2),
        labels: ['夕焼けと予測', '見逃し'],
        max: 3,
      },
      {
        title: '正解札がその他の 3 枚',
        values: counts.slice(2),
        labels: ['誤検出', 'その他と予測'],
        max: 3,
      },
      `境目 ${fixed(t / 10)}。正解 ${counts[0] + counts[3]} 枚、見逃し ${counts[1]} 枚、誤検出 ${counts[2]} 枚。`,
    );
  },
  shift(loss: number) {
    const values = [13, 11, 9, 5];
    const shifted = values.map((v) => v - 2 * loss);
    const active = [0, 1];
    return compare(
      {
        title: '模型の得点 ／ 枠は夕焼け',
        values: values.map((v) => v / 10),
        active,
        limit: 1,
        max: 1.3,
      },
      {
        title: '照明を変えた得点 ／ 破線は 1',
        values: shifted.map((v) => v / 10),
        active,
        limit: 1,
        max: 1.3,
      },
      `赤が ${loss / 10} 減ると得点は ${(2 * loss) / 10} 下がり、見逃しは ${shifted.slice(0, 2).filter((v) => v < 10).length} 枚です。`,
    );
  },
  tune(t: number) {
    const values = [12, 9, 8, 4],
      labels = ['夕', '夕', '他', '他'];
    const ok = values.map((v, i) => flag(v >= t === i < 2));
    return compare(
      {
        title: `調整用の得点 ／ 破線は ${fixed(t / 10)}`,
        values: values.map((v) => v / 10),
        labels,
        limit: t / 10,
        max: 1.3,
      },
      { title: '正解なら 1 ／ 下は正解札', values: ok, labels },
      `調整用は ${sum(ok)} / 4。ここでは最終用の札を使いません。`,
    );
  },
  rooms(i: number) {
    const labels = ['夕 0', '夕 1', '他 2', '他 3'];
    const before = [13, 11, 9, 5],
      after = [9, 7, 11, 3];
    return compare(
      {
        title: '模型の得点 ／ 破線は 1',
        values: before.map((v) => v / 10),
        labels,
        limit: 1,
        active: [i],
        max: 1.3,
      },
      {
        title: '別室の得点 ／ 破線は 1',
        values: after.map((v) => v / 10),
        labels,
        limit: 1,
        active: [i],
        max: 1.3,
      },
      `札 ${i} は ${before[i] / 10} から ${after[i] / 10} へ。${before[i] >= 10 === after[i] >= 10 ? '判定は同じです。' : '判定が変わりました。'}`,
    );
  },
};
