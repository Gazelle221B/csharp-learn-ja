import { Pen } from '../draw.ts';
import { scene } from '../lab.ts';

export const laneOf = (door: number, radius: number) => door - radius * 2;

export type Route = 'Complete' | 'Partial' | 'Invalid';
export function judge(pending: boolean, route: Route, left: number) {
  if (pending) return '計算中';
  if (route === 'Invalid') return '道がない';
  const near = left <= 50;
  if (route === 'Partial') return near ? '行ける端まで来た' : '途中まで移動中';
  return near ? '到着' : '移動中';
}

const floors = [{ name: '受付側', from: 0, to: 400 }, { name: '倉庫側', from: 430, to: 800 }];
/** target から range 以内で、いちばん近い床の点。 */
export function nearest(target: number, range: number) {
  let best: { name: string; point: number } | undefined;
  let bestGap = range;
  for (const { name, from, to } of floors) {
    const point = Math.min(to, Math.max(from, target));
    const gap = Math.abs(target - point);
    if (gap > bestGap) continue;
    bestGap = gap;
    best = { name, point };
  }
  return best;
}

/** 10 cm 以上近づかない記録が limit 回続いたら、その記録の番号(1 始まり)を返す。 */
export function stuckAt(left: readonly number[], limit: number) {
  let stuck = 0;
  for (let i = 1; i < left.length; i++) {
    stuck = left[i - 1]! - left[i]! < 10 ? stuck + 1 : 0;
    if (stuck === limit) return i + 1;
  }
  return undefined;
}
export const records = {
  廊下: [600, 520, 430, 350, 260],
  扉の前: [600, 520, 515, 512, 511],
  人を待つ: [600, 595, 592, 500, 410],
  一度進む: [600, 595, 592, 582, 577],
} as const;

const cart = (pen: Pen, x: number, y: number, r: number) =>
  pen.dot(x, y, r, { tone: 'blue', fill: 'blue', soft: true }).dot(x, y, 3, { tone: 'blue', fill: 'blue' });

const door = scene({
  title: 'カートの中心が通れる幅を測る',
  alt: '上から見た壁と扉、その手前の丸いカート、中心が動ける道幅',
  controls: [
    { type: 'range', name: 'radius', label: 'カートの半径', min: 30, max: 70, step: 5, value: 50, unit: ' cm' },
    { type: 'range', name: 'door', label: '扉の幅', min: 60, max: 200, step: 10, value: 110, unit: ' cm' },
  ],
  draw({ radius, door: width }) {
    const lane = laneOf(width, radius);
    const s = .75;
    const half = width * s / 2;
    const pen = new Pen(280).window(6, 220, 308, '焼き込みに使う Agent Type', [['Radius', (radius / 100).toFixed(2), true]]);
    if (lane > 0) pen.box(160 - lane * s / 2, 14, lane * s, 120, { tone: 'good', fill: 'good', soft: true }, 0);
    pen.box(6, 62, 154 - half, 18, { tone: 'ink', fill: 'muted', soft: true }, 1).box(160 + half, 62, 154 - half, 18, { tone: 'ink', fill: 'muted', soft: true }, 1);
    pen.text(160, 46, `扉 ${width} cm`, { bold: true });
    cart(pen, 160, 154, radius * s);
    pen.line(160, 154, 160 + radius * s, 154, { tone: 'blue' }).text(160 + radius * s + 8, 154, `半径 ${radius} cm`, { at: 'start', tone: 'blue', bold: true });
    if (lane > 0) pen.text(14, 24, '緑: 中心が通れる帯', { at: 'start', tone: 'good', size: 13 });
    return {
      pen,
      head: lane > 0 ? `中心の道幅 ${lane} cm` : '道ができない',
      note: lane <= 0 ? '左右に半径の分ずつ空けると、中心の通る場所が残りません。見た目の扉が開いていても、道は切れます。'
        : lane <= 20 ? '計算ではぎりぎり残りました。実際の道は細かな升目に分けて作るため、この幅は当てにできません。'
          : '左右に半径の分を空けても、中心の通る帯が残ります。',
    };
  },
});

const status = scene({
  title: '残り 0 cm でも、着いたとは限らない',
  alt: '床の上のカートと目的地、道がつながっている範囲を示した図',
  controls: [
    { type: 'pick', name: 'route', label: '道の状態', options: [['pending', '計算中'], ['Complete', '最後まで'], ['Partial', '途中まで'], ['Invalid', 'なし']], value: 'Partial' },
    { type: 'range', name: 'left', label: 'remainingDistance', min: 0, max: 600, step: 20, value: 300, unit: ' cm' },
  ],
  draw({ route, left }) {
    const pending = route === 'pending';
    const answer = judge(pending, pending ? 'Complete' : route, left);
    const goal = 284;
    const end = route === 'Partial' ? 220 : goal;
    const fixed = pending || route === 'Invalid';
    const at = fixed ? 70 : end - left * .33;
    const pen = new Pen(266).window(6, 158, 308, 'Console に三つの値を出すと', [
      ['pathPending', pending ? 'True' : 'False', pending], ['pathStatus', pending ? '前の道のまま' : `Path${route}`, route === 'Partial' || route === 'Invalid'],
      ['remainingDistance', (left / 100).toFixed(1)],
    ]).box(6, 56, 226, 72, { tone: 'line', fill: 'good', soft: true }, 2)
      .box(route === 'Partial' || route === 'Invalid' ? 258 : 232, 56, route === 'Partial' || route === 'Invalid' ? 56 : 82, 72, { tone: 'line', fill: 'good', soft: true }, 2);
    if (route === 'Partial' || route === 'Invalid') pen.text(245, 144, '床の切れ目', { tone: 'warn', size: 13, bold: true });
    if (!fixed) pen.line(at, 92, end, 92, { tone: 'accent', weight: 5, dash: true });
    if (pending) pen.text(180, 92, '? ? ?', { tone: 'muted', bold: true, size: 18 });
    pen.path('M0 0V-34L20 -26L0 -18', { tone: 'earth', fill: 'earth' }, `translate(${goal} 104)`).text(goal, 42, '目的地', { tone: 'earth', bold: true });
    if (route === 'Partial') pen.line(end, 66, end, 118, { tone: 'accent', weight: 3 }).text(end - 4, 42, '行ける端', { tone: 'accent', bold: true, at: 'end' });
    cart(pen, at, 92, 14);
    return {
      pen,
      head: `判断: ${answer}`,
      note: pending ? '新しい道を数えている途中です。残りの距離には、まだ意味がありません。スライダーで 0 にしても判断は変わりません。'
        : route === 'Invalid' ? '使える道がありません。距離を見る前に、床の焼き込みと目的地の場所を調べます。'
          : route === 'Partial' ? '残りは目的地までではなく、行ける端までの距離です。0 になっても、旗には届いていません。'
            : left <= 50 ? '道が最後まであり、50 cm 以内に来ました。ここで初めて「到着」と言えます。'
              : '道は最後までつながっています。あとは距離が縮むのを見ます。',
    };
  },
});

const sample = scene({
  title: 'いちばん近い床は、壁の向こうかもしれない',
  alt: '横から見た受付側と倉庫側の床、間の壁、探す範囲の円、見つかった点',
  controls: [
    { type: 'range', name: 'target', label: '頼んだ場所', min: 350, max: 480, step: 10, value: 420, unit: ' cm' },
    { type: 'range', name: 'range', label: '探す範囲', min: 5, max: 80, step: 5, value: 50, unit: ' cm' },
  ],
  draw({ target, range }) {
    const found = nearest(target, range);
    const x = (cm: number) => 20 + (cm - 320) * 1.45;
    const y = 128;
    const pen = new Pen(272);
    pen.dot(x(target), y, range * 1.45, { tone: 'accent', fill: 'accent', soft: true, dash: true, weight: 1.5 });
    pen.box(x(400), 34, x(430) - x(400), y - 34, { tone: 'ink', fill: 'muted', soft: true }, 1).text(x(415), 20, '壁', { bold: true });
    pen.line(2, y, x(400), y, { tone: 'good', weight: 7 }).line(x(430), y, 318, y, { tone: 'good', weight: 7 });
    pen.text(50, 164, '受付側の床', { tone: 'good', bold: true }).text(260, 164, '倉庫側の床', { tone: 'good', bold: true });
    pen.arrow(x(target), 70, x(target), y - 8, { tone: 'earth', weight: 3 }).text(x(target), 56, '頼んだ所', { tone: 'earth', bold: true });
    if (found) pen.dot(x(found.point), y, 8, { tone: 'accent', fill: 'accent' });
    pen.window(6, 188, 308, 'Console に出すと', [
      ['SamplePosition の答え', found ? 'True' : 'False', !found], ['hit.position の x', found ? (found.point / 100).toFixed(1) : '使わない'],
    ]);
    return {
      pen,
      head: found ? `${found.name} ${found.point} cm が見つかった` : '範囲の中に床がない',
      note: !found ? '失敗と分かるのは、悪いことではありません。指定した場所が床から外れている、と気付けます。'
        : found.point === target ? '頼んだ場所が、そのまま床の上でした。'
          : found.name === '倉庫側' ? '直線ではこの点が最も近いのですが、壁の向こうです。受付から来たカートは、遠回りするか、たどり着けません。'
            : '近くの床へ寄せました。受付側にいるカートなら、そのまま向かえます。',
    };
  },
});

const carve = scene({
  title: '箱が扉をふさいだとき、道を引き直すか',
  alt: '上から見た部屋。二つの扉のどちらを通ってカートが出口へ向かうかを示した図',
  controls: [
    { type: 'pick', name: 'box', label: '箱の場所', options: [['none', 'なし'], ['left', '左の扉'], ['right', '右の扉']], value: 'left' },
    { type: 'pick', name: 'carve', label: '箱の Carve', options: [['off', 'オフ'], ['on', 'オン']], value: 'off' },
  ],
  draw({ box, carve: cut }) {
    const detour = box === 'left' && cut === 'on';
    const blocked = box === 'left' && !detour;
    const pen = new Pen(302).window(6, 218, 308, '箱の NavMesh Obstacle', [['Carve', cut === 'on' ? '✓' : '□', cut === 'on'], ['Carve Only Stationary', '✓']])
      .box(6, 8, 308, 204, { tone: 'line', fill: 'good', soft: true }, 2);
    for (const [from, to] of [[6, 76], [132, 222], [278, 314]] as const) pen.box(from, 98, to - from, 14, { fill: 'muted', soft: true }, 1);
    const gate = detour ? 250 : 104;
    const path: [number, number][] = [[104, 186], [gate, 130], [gate, 80], [104, 34]];
    pen.points(blocked ? path.slice(0, 2) : path, { tone: 'accent', weight: 5 });
    if (blocked) pen.points([[104, 84], [104, 34]], { tone: 'accent', weight: 3, dash: true });
    if (box !== 'none') {
      const x = box === 'left' ? 104 : 250;
      pen.box(x - 24, 81, 48, 48, { tone: 'earth', fill: 'earth', soft: true, weight: 3 }, 3).text(x, 105, '箱', { tone: 'earth', bold: true });
      if (cut === 'on') pen.box(x - 32, 73, 64, 64, { tone: 'warn', dash: true, weight: 2 }, 3);
    }
    cart(pen, 104, blocked ? 150 : 186, 14);
    pen.path('M0 0V-30L20 -22L0 -14', { tone: 'earth', fill: 'earth' }, 'translate(104 44)').text(140, 30, '出口', { at: 'start', tone: 'earth', bold: true });
    return {
      pen,
      head: blocked ? '左の扉へ向かい、箱の前でつかえる' : detour ? '右の扉へ回る道に変わる' : '左の扉をまっすぐ通る',
      note: blocked ? '道は箱がないときのままです。近くの物をよける動きだけでは、ふさがった扉は越えられません。'
        : detour ? '箱の周りが床から切り抜かれ（赤い点線）、新しい道が右の扉を選びました。'
          : box === 'right' ? '使わない扉に箱があります。Carve を切り替えても、この道は変わりません。' : '箱がなければ、近いほうの扉を通ります。',
    };
  },
});

const stuck = scene({
  title: '距離の記録から、立ち往生を見つける',
  alt: '5 回分の残り距離の折れ線と、止まったと判断した記録',
  controls: [
    { type: 'pick', name: 'place', label: '記録した場面', options: [['廊下', '廊下'], ['扉の前', '扉の前'], ['人を待つ', '人を待つ'], ['一度進む', '一度進む']], value: '人を待つ' },
    { type: 'range', name: 'limit', label: '止まったとみなす回数', min: 1, max: 4, value: 3, unit: ' 回' },
  ],
  draw({ place, limit }) {
    const list = records[place];
    const found = stuckAt(list, limit);
    const x = (i: number) => 52 + i * 58;
    const y = (cm: number) => 180 - (cm - 200) * .36;
    const pen = new Pen(220);
    for (const cm of [200, 400, 600]) pen.line(40, y(cm), 312, y(cm), { tone: 'line', weight: 1 }).text(36, y(cm), cm, { at: 'end', size: 13, tone: 'muted' });
    pen.points(list.map((cm, i) => [x(i), y(cm)]), { tone: 'blue', weight: 3 });
    list.forEach((cm, i) => {
      const slow = i > 0 && list[i - 1]! - cm < 10;
      const mark = found === i + 1;
      if (slow) pen.box(x(i) - 8, y(cm) - 8, 16, 16, { tone: 'warn', fill: 'warn', soft: !mark }, 1);
      else pen.dot(x(i), y(cm), 7, { tone: 'blue', fill: 'blue' });
      pen.text(x(i), y(cm) - 20, cm, { size: 13, bold: mark }).text(x(i), 204, `${i + 1} 回目`, { size: 13, tone: mark ? 'warn' : 'muted', bold: mark });
    });
    return {
      pen,
      head: `${place}: ${found ? `${found} 回目の記録で停止と判断` : '進んでいる'}`,
      note: found && (place === '人を待つ' || place === '一度進む') ? '少し待っただけで止まったと決めました。このあと進み始めています。回数を増やすと、待てるようになります。'
        : found ? '四角い点は 10 cm も近づかなかった記録です。四角が続いたので、道を頼み直す番です。'
          : place === '扉の前' ? '四角い点が続いているのに、まだ待っています。回数が多過ぎると、気付くのが遅れます。'
            : '四角い点は 10 cm も近づかなかった記録です。丸が来たら、数え直します。',
    };
  },
});

const agent = scene({
  title: '半径を直す場所は、二つのうちどちらか',
  alt: '上から見た幅 80 センチの扉とカート。よける大きさの円と、緑の歩ける範囲を比べる図',
  controls: [{ type: 'pick', name: 'fix', label: '試すこと', options: [['none', 'まだ直さない'], ['avoid', 'カートの Radius を 0.3'], ['bake', 'Agent Type を 0.3 で焼き直す']], value: 'avoid' }],
  draw({ fix }) {
    const lane = laneOf(80, fix === 'bake' ? 30 : 50);
    const own = fix === 'avoid' ? 30 : 50;
    const s = .8;
    const pen = new Pen(304);
    if (lane > 0) pen.box(22, 8, 276, 54, { tone: 'good', fill: 'good', soft: true, weight: 0 }, 0).box(22, 100, 276, 98, { tone: 'good', fill: 'good', soft: true, weight: 0 }, 0)
      .box(160 - lane * s / 2, 62, lane * s, 38, { tone: 'good', fill: 'good', soft: true, weight: 0 }, 0);
    else pen.box(22, 8, 276, 38, { tone: 'good', fill: 'good', soft: true, weight: 0 }, 0).box(22, 116, 276, 82, { tone: 'good', fill: 'good', soft: true, weight: 0 }, 0);
    pen.box(6, 72, 122, 18, { fill: 'muted', soft: true }, 1).box(192, 72, 122, 18, { fill: 'muted', soft: true }, 1);
    pen.dot(160, 152, own * s, { tone: 'earth', dash: true });
    cart(pen, 160, 152, 18);
    pen.text(212, 152, 'よける大きさ', { at: 'start', tone: 'earth', bold: true, size: 13 });
    pen.text(160, 27, lane > 0 ? '扉を通って、つながった' : '扉の前後で切れている', { tone: lane > 0 ? 'good' : 'warn', bold: true });
    pen.window(6, 212, 308, '二か所の Radius', [['NavMesh Agent（カート）', (own / 100).toFixed(1), fix === 'avoid'], ['Agent Type（焼き込み）', fix === 'bake' ? '0.3' : '0.5', fix === 'bake']]);
    return {
      pen,
      head: lane > 0 ? `中心の道幅 ${lane} cm ができた` : '緑の地図は切れたまま',
      note: { none: '扉は 80 cm、焼き込みの半径は 50 cm です。左右に 50 ずつ空けると、通る場所が残りません。', avoid: '小さくなったのは、ほかの物をよけるときの円だけです。焼いてある地図は変わりません。', bake: '地図のほうを小さな半径で焼き直しました。カートの見た目も、この大きさに収まるか確かめます。' }[fix],
    };
  },
});

/** 幅 lane の帯の左端が from にあるとき、size の升目のうち丸ごと収まる物の番号。 */
export function freeCells(from: number, lane: number, size: number) {
  const list: number[] = [];
  for (let i = Math.ceil(from / size); (i + 1) * size <= from + lane; i++) list.push(i);
  return list;
}

const cells = scene({
  title: '同じ 20 cm の道でも、残るときと消えるとき',
  alt: '升目を敷いた床と、幅 20 センチの通れる帯。丸ごと帯に入る升目だけを塗る図',
  controls: [
    { type: 'range', name: 'size', label: '升目の大きさ', min: 5, max: 25, step: 5, value: 15, unit: ' cm' },
    { type: 'range', name: 'shift', label: '扉を右へずらす', min: 0, max: 15, step: 5, value: 5, unit: ' cm' },
  ],
  draw({ size, shift }) {
    const from = 40 + shift;
    const free = freeCells(from, 20, size);
    const x = (cm: number) => 12 + cm * 3;
    const pen = new Pen(266);
    for (let i = 0; (i + 1) * size <= 100; i++) {
      for (let row = 0; row < 3; row++) {
        const on = free.includes(i);
        pen.box(x(i * size), 46 + row * 42, size * 3, 42, { tone: on ? 'good' : 'line', fill: on ? 'good' : 'paper', soft: true, weight: on ? 3 : 1 }, 0);
      }
    }
    pen.line(x(from), 30, x(from), 182, { tone: 'earth', weight: 3, dash: true }).line(x(from + 20), 30, x(from + 20), 182, { tone: 'earth', weight: 3, dash: true })
      .text(x(from + 10), 16, '中心が通れる 20 cm', { tone: 'earth', bold: true, size: 13 });
    pen.window(6, 198, 308, 'NavMesh Surface の Advanced', [['升目の大きさ（Voxel Size）', (size / 100).toFixed(2), true]]);
    return {
      pen,
      head: free.length ? `帯に収まる升目が ${free.length} 列、道が残る` : '収まる升目がなく、道が消える',
      note: free.length ? '茶色の線の間に、丸ごと入る升目がありました。扉の幅は変えずに、置く場所だけずらしてみてください。'
        : '帯はあるのに、どの升目も線をまたいでいます。扉を少しずらすか、升目を細かくすると道が現れます。',
    };
  },
});

export const reaches = (height: number, range: number) => height <= range;

const height = scene({
  title: '真下に床があるのに、見つからない',
  alt: '横から見た床と、その上に浮いた頼んだ場所。探す範囲の円が床へ届くかを示した図',
  controls: [
    { type: 'range', name: 'up', label: '頼んだ場所の高さ', min: 0, max: 2, step: .25, value: 1, unit: ' m' },
    { type: 'range', name: 'range', label: '探す範囲', min: .25, max: 2, step: .25, value: .5, unit: ' m' },
  ],
  draw({ up, range }) {
    const found = reaches(up, range);
    const s = 48;
    const floor = 206;
    const y = floor - up * s;
    const pen = new Pen(310);
    pen.dot(160, y, range * s, { tone: found ? 'good' : 'warn', fill: found ? 'good' : 'warn', soft: true, dash: true, weight: 2 });
    pen.box(0, floor, 320, 104, { tone: 'paper', fill: 'paper', weight: 0 }, 0).floor(floor);
    pen.dot(160, y, 6, { tone: 'earth', fill: 'earth' }).text(174, y - 12, '頼んだ場所', { at: 'start', tone: 'earth', bold: true });
    if (up > 0) pen.arrow(70, floor - 3, 70, y, { tone: 'earth' }).line(62, y, 154, y, { tone: 'earth', weight: 1, dash: true }).text(60, (floor + y) / 2, `${up} m`, { at: 'end', tone: 'earth', bold: true });
    if (found) pen.dot(160, floor, 8, { tone: 'good', fill: 'good' });
    pen.window(6, 226, 308, 'Console に出すと', [['頼んだ場所の y', up], ['SamplePosition の答え', found ? 'True' : 'False', !found]]);
    return {
      pen,
      head: found ? '真下の床が見つかった' : `あと ${(up - range).toFixed(2)} m 届かない`,
      note: found ? '円が床に届きました。範囲をむやみに広げず、先に頼む場所の高さを床へそろえるのが確実です。'
        : '探す範囲は横だけでなく、上下にも同じ長さです。押した場所の高さを、そのまま渡していないか見ます。',
    };
  },
});

const rooms = {
  narrow: { name: '扉が狭い', values: ['False', 'PathPartial', '0.0'], at: [160, 92], act: '扉の地図を直す', why: '計算は終わり、行ける端まで来ています。扉の所で緑が切れているので、待っていても進みません。' },
  asking: { name: '頼んだ直後', values: ['True', '前の道のまま', '0.0'], at: [160, 160], act: '次のコマまで待つ', why: '残り 0 は、受付に着いたときの数です。計算が終わるまで、ほかの二つは読みません。' },
  crowd: { name: '向かい合い', values: ['False', 'PathComplete', '2.4'], at: [160, 98], act: '距離の記録を取る', why: '道は最後まであり、値だけ見れば正常です。しばらく 2.4 のままなら、立ち往生だと分かります。' },
  done: { name: '着いた', values: ['False', 'PathComplete', '0.0'], at: [250, 34], act: '「到着」と表示する', why: '計算が終わり、道が最後まであり、残りも近い。三つそろったので到着です。' },
} as const;

const four = scene({
  title: '四つの止まり方を、三つの値で見分ける',
  alt: '受付と出口が壁で分かれた部屋を上から見た図と、カートの三つの値',
  controls: [{ type: 'pick', name: 'case', label: '止まっている場面', options: [['narrow', '扉が狭い'], ['asking', '頼んだ直後'], ['crowd', '向かい合い'], ['done', '着いた']], value: 'narrow' }],
  draw({ case: now }) {
    const { values, at: [x, y], act, why } = rooms[now];
    const gap = now === 'narrow' ? 12 : 34;
    const pen = new Pen(312).box(6, 8, 308, 186, { tone: 'line', fill: 'paper' }, 2);
    const green = { tone: 'good', fill: 'good', soft: true, weight: 0 } as const;
    pen.box(14, 14, 292, now === 'narrow' ? 40 : 48, green, 0).box(14, now === 'narrow' ? 92 : 80, 292, now === 'narrow' ? 96 : 108, green, 0);
    if (now !== 'narrow') pen.box(146, 62, 28, 18, green, 0);
    pen.box(6, 64, 154 - gap / 2, 14, { fill: 'muted', soft: true }, 1).box(160 + gap / 2, 64, 154 - gap / 2, 14, { fill: 'muted', soft: true }, 1);
    pen.path('M0 0V-30L20 -22L0 -14', { tone: 'earth', fill: 'earth' }, 'translate(268 46)').text(236, 24, '出口', { at: 'end', tone: 'earth', bold: true }).text(50, 176, '受付', { bold: true });
    if (now === 'narrow' || now === 'crowd') pen.line(160, 176, x, y + 16, { tone: 'accent', weight: 4, dash: true });
    if (now === 'asking') pen.text(160, 128, '? ? ?', { tone: 'muted', bold: true, size: 18 });
    cart(pen, x, y, 14);
    if (now === 'crowd') pen.dot(160, 50, 14, { tone: 'violet', fill: 'violet', soft: true }).dot(160, 50, 3, { fill: 'violet' }).arrow(160, 68, 160, 80, { tone: 'violet' });
    pen.window(6, 204, 308, 'Console に三つの値を出すと', [['pathPending', values[0], now === 'asking'], ['pathStatus', values[1], now === 'narrow'], ['remainingDistance', values[2], now === 'crowd']]);
    return { pen, head: `次にすること: ${act}`, note: why };
  },
});

/** 近づかなかった回数の数え方。reset が false なら、進んでも 0 に戻さない。 */
export function stuckCounts(left: readonly number[], reset: boolean) {
  let count = 0;
  return left.map((cm, i) => {
    if (i > 0) count = left[i - 1]! - cm < 10 ? count + 1 : reset ? 0 : count;
    return count;
  });
}
const walk = [600, 595, 500, 496, 400, 393, 300];

const counter = scene({
  title: '進んだら 0 に戻すのは、なぜか',
  alt: '七回分の残り距離の棒と、その下に並べた数え札',
  controls: [{ type: 'pick', name: 'reset', label: '10 cm 以上進んだとき', options: [['no', '回数を残す'], ['yes', '0 に戻す']], value: 'no' }],
  draw({ reset }) {
    const counts = stuckCounts(walk, reset === 'yes');
    const hit = counts.indexOf(3);
    const pen = new Pen(262).text(8, 14, '残りの距離', { at: 'start', size: 13, tone: 'muted' }).line(8, 168, 312, 168, { tone: 'line' });
    walk.forEach((cm, i) => {
      const x = 14 + i * 43;
      const slow = i > 0 && walk[i - 1]! - cm < 10;
      pen.box(x, 168 - cm * .2, 34, cm * .2, { tone: slow ? 'warn' : 'blue', fill: slow ? 'warn' : 'blue', soft: true, dash: slow }, 1).text(x + 17, 168 - cm * .2 - 11, cm, { size: 13 });
      const stop = i === hit;
      pen.dot(x + 17, 208, 16, { tone: stop ? 'warn' : counts[i] ? 'earth' : 'line', fill: stop ? 'warn' : 'paper', soft: stop, weight: stop ? 4 : 2 }).text(x + 17, 208, counts[i]!, { bold: true, size: 16 });
    });
    pen.text(160, 246, '丸の中は、近づかなかった回数', { size: 13, tone: 'muted' });
    return {
      pen,
      head: hit < 0 ? 'いちばん多くて 1 回。進んでいると分かる' : `${hit + 1} 回目の記録で「停止」とまちがえる`,
      note: hit < 0 ? '進むたびに数え直すので、短い待ちが何度あっても合計されません。続けて止まったときだけ 3 に届きます。'
        : '赤い点線の棒は、ちょっと待っただけの記録です。進んだのに回数を残すと、離れた三回の待ちが足されます。',
    };
  },
});

export const scenes = { door, status, sample, carve, stuck, agent, cells, height, four, counter };
