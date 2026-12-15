import { Pen } from '../draw.ts';
import { scene } from '../lab.ts';

type Pin = 'left' | 'center' | 'right';
/** 幅 100 のボタン。幅 640 の画面で右のすき間が 20 になるように置いてある。 */
export const buttonMiddle = (screen: number, pin: Pin) =>
  ({ left: 570, center: screen / 2 + 250, right: screen - 70 })[pin];
export const rightGap = (screen: number, pin: Pin) => screen - buttonMiddle(screen, pin) - 50;

/** RectTransform の横 1 方向。親の左端から測った左端と右端を返す。 */
export function edgesOf(parent: number, min: number, max: number, pos: number, delta: number, pivot: number) {
  return { left: parent * min + pos - delta * pivot, right: parent * max + pos + delta * (1 - pivot) };
}

/** Canvas Scaler の Scale With Screen Size(Match Width Or Height)と同じ混ぜ方。基準は 640 × 960。 */
export function scaleOf(width: number, height: number, match: number) {
  const byWidth = Math.log2(width / 640);
  const byHeight = Math.log2(height / 960);
  return 2 ** (byWidth + (byHeight - byWidth) * match);
}

export interface Area { x: number; y: number; width: number; height: number }
export const phones = {
  portrait: { name: '縦', width: 1000, height: 2000, safe: { x: 0, y: 100, width: 1000, height: 1800 } },
  landscape: { name: '横', width: 2000, height: 1000, safe: { x: 100, y: 50, width: 1800, height: 950 } },
} as const;
export const percentOf = (width: number, height: number, safe: Area) => ({
  left: Math.trunc(safe.x * 100 / width), right: Math.trunc((safe.x + safe.width) * 100 / width),
  bottom: Math.trunc(safe.y * 100 / height), top: Math.trunc((safe.y + safe.height) * 100 / height),
});

const anchor = scene({
  title: '画面の幅を変えて、ボタンを追いかける',
  alt: '画面の枠と、ピンに結ばれた幅 100 のボタン',
  controls: [
    { type: 'range', name: 'screen', label: '画面の幅', min: 400, max: 900, step: 20, value: 400 },
    { type: 'pick', name: 'pin', label: 'アンカー（ピン）', options: [['left', '左端'], ['center', '中央'], ['right', '右端']], value: 'center' },
  ],
  draw({ screen, pin }) {
    const s = .32;
    const middle = buttonMiddle(screen, pin);
    const gap = rightGap(screen, pin);
    const x = (value: number) => 14 + value * s;
    const at = { left: 0, center: screen / 2, right: screen }[pin];
    const pen = new Pen(254).window(6, 170, 308, 'ボタンの Rect Transform', [
      ['Anchors の Min X と Max X', { left: '0 と 0', center: '0.5 と 0.5', right: '1 と 1' }[pin], true], ['Pos X', middle - at],
    ]).box(x(0), 24, screen * s, 110, { tone: 'ink', fill: 'panel', weight: 3 }, 6);
    pen.line(x(at), 14, x(at), 144, { tone: 'earth', weight: 2, dash: true })
      .path('M0 0L-8 -13H8Z', { tone: 'earth', fill: 'earth' }, `translate(${x(at)} 24)`);
    pen.line(x(at), 79, x(middle), 79, { tone: 'earth', weight: 3 });
    const tone = gap < 0 ? 'warn' : 'accent';
    pen.box(x(middle - 50), 61, 100 * s, 36, { tone, fill: 'paper', weight: 3, dash: gap < 0 }, 5).box(x(middle - 50), 61, 100 * s, 36, { tone, fill: tone, soft: true, weight: 0 }, 5)
      .text(x(middle), 79, '出', { tone, bold: true });
    pen.text(x(screen / 2), 156, `画面の幅 ${screen}`, { size: 13, tone: 'muted' });
    return {
      pen,
      head: `右のすき間 ${gap}${gap < 0 ? '（はみ出し）' : ''}`,
      note: pin === 'right' ? '右端から測っているので、どの幅でもすき間は 20 のままです。'
        : gap < 0 ? `ボタンは「${pin === 'left' ? '左端' : '中央'}からの距離」を正しく守っています。守った結果、画面の外へ出ました。`
          : gap === 20 ? '幅 640 の画面では、どのピンでも同じ見た目です。ここだけ見ていると、違いに気付けません。'
            : `${pin === 'left' ? '左端' : '中央'}からの距離を守るため、右のすき間が変わります。`,
    };
  },
});

const pivot = scene({
  title: '文字が増えたとき、札はどちらへ伸びるか',
  alt: '幅の変わる札と、動かない基準点',
  controls: [
    { type: 'range', name: 'pivot', label: 'ピボットの x', min: 0, max: 100, step: 10, value: 50, unit: '%' },
    { type: 'range', name: 'width', label: '札の幅', min: 80, max: 240, step: 20, value: 200 },
  ],
  draw({ pivot: percent, width }) {
    const { left, right } = edgesOf(400, .5, .5, 0, width, percent / 100);
    const s = .75;
    const x = (value: number) => 10 + value * s;
    const first = edgesOf(400, .5, .5, 0, 80, percent / 100);
    const pen = new Pen(256).window(6, 150, 308, '札の Rect Transform', [['Pivot X', percent / 100, true], ['Pos X', 0], ['Width', width]]).box(x(0), 16, 400 * s, 100, { tone: 'line', fill: 'panel' }, 4);
    const out = left < 0 || right > 400;
    pen.box(x(left), 46, width * s, 42, { tone: out ? 'warn' : 'blue', fill: out ? 'warn' : 'blue', soft: true }, 4);
    pen.box(x(first.left), 46, 80 * s, 42, { tone: 'muted', weight: 1.5, dash: true }, 4);
    pen.line(x(200), 28, x(200), 104, { tone: 'accent', weight: 2 }).dot(x(200), 67, 7, { tone: 'accent', fill: 'accent' });
    pen.text(x(200), 132, '基準点は動かない', { tone: 'accent', bold: true });
    return {
      pen,
      head: `札は ${left.toFixed(0)} から ${right.toFixed(0)} まで`,
      note: out ? `幅 400 の親から、${left < 0 ? '左' : '右'}へはみ出しました。` : percent === 0 ? '左端が止まり、文字が増えるほど右へ伸びます。点線は幅 80 のときの札です。'
        : percent === 100 ? '右端が止まり、左へ伸びます。点線は幅 80 のときの札です。'
          : '基準点を挟んで両側へ伸びます。点線は幅 80 のときの札です。',
    };
  },
});

const stretch = scene({
  title: '帯を、親と一緒に伸ばすか',
  alt: '親の枠と、その中の案内の帯',
  controls: [
    { type: 'range', name: 'parent', label: '親の幅', min: 240, max: 480, step: 20, value: 320 },
    { type: 'pick', name: 'mode', label: 'アンカーの min と max', options: [['point', '1 か所 0.5 と 0.5'], ['both', '両端 0 と 1']], value: 'point' },
  ],
  draw({ parent, mode }) {
    const both = mode === 'both';
    const { left, right } = edgesOf(parent, both ? 0 : .5, both ? 1 : .5, 0, both ? -40 : 360, .5);
    const s = .58;
    const x = (value: number) => 160 + (value - parent / 2) * s;
    const out = left < 0;
    const tone = out ? 'warn' : 'blue';
    const pen = new Pen(242).window(6, 158, 308, '帯の Rect Transform', [
      ['Anchors の Min X と Max X', both ? '0 と 1' : '0.5 と 0.5', true], both ? ['Left と Right', '20 と 20'] : ['Pos X と Width', '0 と 360'],
    ]).box(x(0), 26, parent * s, 92, { tone: 'ink', fill: 'panel', weight: 3 }, 5);
    pen.box(x(left), 52, (right - left) * s, 40, { tone, fill: tone, soft: true, dash: out }, 4).text(160, 72, '本日の展示', { bold: true });
    for (const at of both ? [0, parent] : [parent / 2]) pen.path('M0 0L-8 -13H8Z', { tone: 'earth', fill: 'earth' }, `translate(${x(at)} 26)`);
    pen.text(160, 140, `親の幅 ${parent}`, { tone: 'muted', size: 13 });
    return {
      pen,
      head: `帯の幅 ${right - left}、左右のすき間 ${left}`,
      note: both ? '両端のピンから 20 ずつ内側に入れました。親が狭くなると、帯も一緒に縮みます。Size Delta の -40 は「親より 40 狭い」という意味です。'
        : out ? '幅 360 と決めたので、親が狭くなっても縮みません。' : '幅 360 が収まる親なら困りません。親を 360 より狭くしてみてください。',
    };
  },
});

const scaler = scene({
  title: '基準の画面に合わせた部品を、別の画面へ',
  alt: '基準の縦長の画面と、選んだ画面でのボタンの大きさを並べた図',
  controls: [
    { type: 'pick', name: 'device', label: '表示する画面', options: [['640x960', '縦 640 × 960'], ['960x640', '横 960 × 640'], ['900x1200', 'タブレット 900 × 1200']], value: '960x640' },
    { type: 'range', name: 'match', label: 'Match（0 は幅、100 は高さ）', min: 0, max: 100, step: 10, value: 0, unit: '%' },
  ],
  draw({ device, match }) {
    const [width, height] = device.split('x').map(Number) as [number, number];
    const scale = scaleOf(width, height, match / 100);
    const s = .16;
    const pen = new Pen(306).window(6, 222, 308, 'Canvas Scaler', [['Reference Resolution', '640 × 960'], ['Match', match / 100, true]]);
    const show = (x: number, w: number, h: number, k: number, name: string, tone: 'muted' | 'accent') => {
      const y = 98 - h * s / 2;
      pen.box(x, y, w * s, h * s, { tone: 'ink', fill: 'panel', weight: 3 }, 6);
      const size = 300 * k * s;
      const tall = 160 * k * s;
      pen.box(x + (w * s - size) / 2, y + h * s - tall - 12 * k, size, tall, { tone, fill: tone, soft: true }, 4)
        .text(x + w * s / 2, y + h * s - tall / 2 - 12 * k, '入場', { bold: true, size: Math.max(13, 15 * k) });
      pen.text(x + w * s / 2, 208, name, { size: 13, tone: 'muted' });
    };
    show(14, 640, 960, 1, '基準の画面', 'muted');
    show(width > 900 ? 152 : 162, width, height, scale, 'この画面', 'accent');
    return {
      pen,
      head: `部品は ${scale.toFixed(2)} 倍`,
      note: device === '640x960' ? '基準と同じ画面では、Match を動かしても 1 倍のままです。確かめるときは、形の違う画面を選びます。'
        : device === '960x640' ? (match < 50 ? '横幅は基準の 1.5 倍なので、部品も大きくなります。高さは減ったのに大きくなり、縦に入る数が減ります。'
          : match === 50 ? '幅の 1.5 倍と高さの 3 分の 2 倍が、ちょうど打ち消し合います。'
            : '高さが減った分だけ、部品を小さくします。入りやすくなりますが、押しにくくならないか確かめます。')
          : '幅も高さも増えた画面です。どちらに合わせても少し大きくなります。',
    };
  },
});

const safe = scene({
  title: '背景は端まで、操作は安全な所へ',
  alt: 'カメラの切り欠きと画面下の操作線があるスマホに、背景と二つのボタンを重ねた図',
  controls: [
    { type: 'pick', name: 'turn', label: '持ち方', options: [['portrait', '縦'], ['landscape', '横']], value: 'landscape' },
    { type: 'pick', name: 'inset', label: 'ボタンの親', options: [['screen', '画面全体'], ['safe', 'セーフエリア']], value: 'screen' },
  ],
  draw({ turn, inset }) {
    const phone = phones[turn];
    const s = turn === 'portrait' ? .1 : .145;
    const w = phone.width * s;
    const h = phone.height * s;
    const x = 160 - w / 2;
    const y = 12;
    const area = { x: x + phone.safe.x * s, y: y + h - (phone.safe.y + phone.safe.height) * s, w: phone.safe.width * s, h: phone.safe.height * s };
    const pen = new Pen(288).window(6, 228, 308, 'Screen.safeArea を Console に出すと', [
      [`x ${phone.safe.x}、y ${phone.safe.y}`, `幅 ${phone.safe.width}、高さ ${phone.safe.height}`],
    ]).box(x, y, w, h, { tone: 'ink', fill: 'blue', soft: true, weight: 4 }, 12);
    pen.box(area.x, area.y, area.w, area.h, { tone: 'good', dash: true }, 2);
    if (turn === 'portrait') pen.box(x + w / 2 - 17, y + 2, 34, 7, { fill: 'ink' }, 3).box(x + w / 2 - 20, y + h - 6, 40, 2, { fill: 'ink' }, 1);
    else pen.box(x + 3, y + h / 2 - 20, 8, 40, { fill: 'ink' }, 3).box(x + w / 2 - 36, y + h - 6, 72, 2, { fill: 'ink' }, 1);
    const parent = inset === 'safe' ? area : { x, y, w, h };
    const tone = inset === 'safe' ? 'accent' : 'warn';
    const button = (bx: number, by: number, bw: number, name: string) =>
      pen.box(bx, by, bw, 24, { tone, fill: 'paper' }, 4).text(bx + bw / 2, by + 12, name, { tone, bold: true, size: 13 });
    if (turn === 'portrait') button(parent.x + (parent.w - 48) / 2, parent.y, 48, '題名'); else button(parent.x, parent.y + (parent.h - 24) / 2, 48, '戻る');
    button(parent.x + (parent.w - 48) / 2, parent.y + parent.h - 24, 48, '入場');
    const { left, right, bottom, top } = percentOf(phone.width, phone.height, phone.safe);
    return {
      pen,
      head: `安全な範囲は 横 ${left}〜${right}%、縦 ${bottom}〜${top}%`,
      note: inset === 'safe' ? '緑の点線の内側に収まりました。背景の色は画面の端まで残っています。'
        : `${turn === 'portrait' ? '題名がカメラに' : '「戻る」がカメラに'}重なり、「入場」が画面下の操作線に重なっています。端から何点空けるかは、機種と持ち方で変わります。`,
    };
  },
});

const shapes = { tall: [360, 800], wide: [800, 360], square: [600, 480] } as const;
/** 幅 360 × 高さ 800 の画面で、端から 20 に置いた 80 × 50 のボタンが、右と上でどれだけ空くか。 */
export function cornerGap(shape: keyof typeof shapes, pins: 'center' | 'corner') {
  const [w, h] = shapes[shape];
  return pins === 'corner' ? { x: 20, y: 20 } : { x: w / 2 - 160, y: h / 2 - 380 };
}

const corner = scene({
  title: '四隅のボタンで、三つの形を見比べる',
  alt: '選んだ形の画面と、四隅に置いたつもりの四つのボタン',
  controls: [
    { type: 'pick', name: 'shape', label: 'Game ビューの形', options: [['tall', '縦に細長い'], ['wide', '横長'], ['square', '四角に近い']], value: 'wide' },
    { type: 'pick', name: 'pins', label: '四つのアンカー', options: [['center', '全部、中央'], ['corner', 'それぞれの角']], value: 'center' },
  ],
  draw({ shape, pins }) {
    const [w, h] = shapes[shape];
    const gap = cornerGap(shape, pins);
    const s = .3;
    const x = 160 - w * s / 2;
    const y = 130 - h * s / 2;
    const pen = new Pen(264).box(x, y, w * s, h * s, { tone: 'ink', fill: 'panel', weight: 3 }, 6);
    const bw = 80 * s;
    const bh = 50 * s;
    let out = 0;
    for (const [right, bottom, mark] of [[0, 0, '1'], [1, 0, '2'], [0, 1, '3'], [1, 1, '4']] as const) {
      const bx = right ? x + (w - gap.x) * s - bw : x + gap.x * s;
      const by = bottom ? y + (h - gap.y) * s - bh : y + gap.y * s;
      const off = gap.x < 0 || gap.y < 0;
      if (off) out++;
      if (by + bh < 2 || by > 258) { pen.arrow(bx + bw / 2, bottom ? 222 : 38, bx + bw / 2, bottom ? 250 : 10, { tone: 'warn', weight: 4 }).text(bx + bw / 2 + (right ? -14 : 14), bottom ? 236 : 24, `${mark} は画面の外`, { at: right ? 'end' : 'start', tone: 'warn', bold: true, size: 13 }); continue; }
      pen.box(bx, by, bw, bh, { tone: off ? 'warn' : 'accent', fill: 'paper', weight: 2.5, dash: off }, 3).text(bx + bw / 2, by + bh / 2, mark, { bold: true, size: 13, tone: off ? 'warn' : 'accent' });
    }
    if (pins === 'center') pen.dot(160, 130, 6, { tone: 'earth', fill: 'earth' }).text(160, 112, '四つのピン', { tone: 'earth', size: 13, bold: true });
    return {
      pen,
      head: out ? '四つとも画面の外へ出た' : pins === 'corner' ? '四つとも、角から 20 のまま' : '四つとも画面の中に見える',
      note: out ? '縦長で合わせた「中央からの距離」を守っています。上下は画面が低くなった分だけ、外へ出ました。'
        : pins === 'corner' ? 'ピンを角へ替えたので、形が変わっても一緒に動きます。ピンを直した効き目が、形を変えるとよく見えます。'
          : 'この形で作ったので、正しく見えます。ほかの二つの形へ切り替えると、まちがいが現れます。',
    };
  },
});

/** 戻る(左から 20)、題名(中央)、閉じる(右から 20)の左右の端。 */
export const bar = (screen: number) => [
  { name: '戻る', left: 20, right: 100 }, { name: '題名', left: screen / 2 - 80, right: screen / 2 + 80 }, { name: '閉じる', left: screen - 100, right: screen - 20 },
];

const collide = scene({
  title: '画面の中にあっても、隣とぶつかる',
  alt: '左に戻る、中央に題名、右に閉じるを置いた画面の上の帯',
  controls: [{ type: 'range', name: 'screen', label: '画面の幅', min: 280, max: 640, step: 20, value: 320 }],
  draw({ screen }) {
    const s = .47;
    const x = (value: number) => 160 + (value - screen / 2) * s;
    const parts = bar(screen);
    const over = parts[0]!.right - parts[1]!.left;
    const pen = new Pen(214).box(x(0), 18, screen * s, 150, { tone: 'ink', fill: 'panel', weight: 3 }, 8);
    parts.forEach(({ name, left, right }, i) => {
      const tone = i === 1 ? 'blue' : 'accent';
      const y = 42;
      pen.box(x(left), y, (right - left) * s, 44, { tone, fill: tone, soft: true }, 4).text(x((left + right) / 2), y + 68, name, { tone, bold: true, size: 13 });
    });
    if (over > 0) pen.box(x(parts[1]!.left), 36, over * s, 56, { tone: 'warn', fill: 'warn', soft: true, weight: 3 }, 1).box(x(parts[2]!.left), 36, over * s, 56, { tone: 'warn', fill: 'warn', soft: true, weight: 3 }, 1);
    pen.text(160, 144, over > 0 ? `${over} ずつ重なる` : `すき間 ${-over} ずつ`, { bold: true, tone: over > 0 ? 'warn' : 'good' });
    pen.text(160, 192, `画面の幅 ${screen}`, { size: 13, tone: 'muted' });
    return {
      pen,
      head: parts.map(({ left, right }) => `${left}〜${right}`).join('、'),
      note: over > 0 ? 'ピンは三つとも正しく、どれも画面の外には出ていません。題名を短くするか、両端に伸ばして間に収めます。'
        : over === 0 ? 'ちょうど触れ合う幅です。これより狭い画面では重なります。' : '左右のボタンは端から、題名は中央から測っています。狭くすると、題名だけが両隣へ近づきます。',
    };
  },
});

const finger = scene({
  title: '縮めたボタンは、指で押せる大きさか',
  alt: '指先の丸と、倍率を掛けた後のボタンの大きさを重ねた図',
  controls: [
    { type: 'range', name: 'size', label: '基準の画面でのボタンの高さ', min: 40, max: 100, step: 10, value: 60 },
    { type: 'range', name: 'scale', label: 'Canvas Scaler の倍率', min: .5, max: 1.5, step: .1, value: .7, unit: ' 倍' },
  ],
  draw({ size, scale }) {
    const real = Math.round(size * scale);
    const ok = real >= 48;
    const px = 1.3;
    const h = real * px;
    const pen = new Pen(268);
    const middle = 124;
    const w = Math.min(304, h * 2);
    pen.box(160 - w / 2, middle - h / 2, w, h, { tone: ok ? 'good' : 'warn', fill: ok ? 'good' : 'warn', soft: true, weight: 3 }, 8);
    pen.dot(160, middle, 24 * px, { tone: 'blue', fill: 'blue', soft: true, dash: true }).text(160, middle, '指先', { tone: 'blue', bold: true });
    pen.line(40, middle - 24 * px, 40, middle + 24 * px, { tone: 'blue', weight: 3 }).text(34, middle, '48', { at: 'end', tone: 'blue', bold: true });
    pen.text(160, 254, `画面でのボタンの高さ ${real}`, { bold: true, tone: ok ? 'good' : 'warn' });
    return {
      pen,
      head: ok ? `高さ ${real}。指先の 48 より大きい` : `高さ ${real}。指先の 48 より小さい`,
      note: ok ? '指先の丸がボタンに収まりました。隣のボタンとの間も空いているか、本物の端末で押して確かめます。'
        : '指先がボタンからはみ出し、隣まで押してしまいます。倍率を戻すか、この画面だけ並べ方を変えます。',
    };
  },
});

/** 最後に並べる人が決める、二つ目のボタンの左端。 */
export const placed = (group: boolean, mine: number, spacing: number) => group ? 80 + spacing : 80 + mine;

const group = scene({
  title: '自分の数字と、親の数字のどちらが効くか',
  alt: '横に並べた三つのボタンと、二つ目のボタンの位置',
  controls: [
    { type: 'pick', name: 'boss', label: '親の Layout Group', options: [['on', 'ある'], ['off', 'ない']], value: 'on' },
    { type: 'range', name: 'mine', label: '自分で入れたすき間', min: 0, max: 60, step: 10, value: 40 },
    { type: 'range', name: 'spacing', label: '親の Spacing', min: 0, max: 60, step: 10, value: 0 },
  ],
  draw({ boss, mine, spacing }) {
    const on = boss === 'on';
    const gap = placed(on, mine, spacing) - 80;
    const pen = new Pen(198).box(8, 12, 304, 92, { tone: on ? 'accent' : 'line', fill: 'panel', weight: on ? 4 : 1.5 }, 6);
    ['地図', '時刻', '出口'].forEach((name, i) => {
      const x = 16 + i * (60 + gap * .8);
      pen.box(x, 36, 60, 46, { tone: 'blue', fill: 'blue', soft: true }, 5).text(x + 30, 59, name, { bold: true });
    });
    pen.window(6, 114, 308, '二か所の数字', [['自分で入れたすき間', mine, !on], ['親の Spacing', on ? spacing : '親に並べる係がいない', on]]);
    return {
      pen,
      head: `画面のすき間は ${gap}`,
      note: on ? '親が最後に並べるので、自分の数字は効きません。親の Spacing を動かすと、三つのすき間がそろって変わります。'
        : '並べる係がいなければ、自分で入れた数字がそのまま残ります。ただし、三つのすき間は自分でそろえます。',
    };
  },
});

const origin = scene({
  title: 'y を、下から測るか上から測るか',
  alt: '横に持ったスマホと、安全な範囲から作ったパネル。下の操作線と重なるかを見る図',
  controls: [
    { type: 'pick', name: 'from', label: 'y の 50 を測り始める端', options: [['bottom', '画面の下'], ['top', '画面の上']], value: 'top' },
    { type: 'pick', name: 'back', label: '背景の親', options: [['screen', '画面全体'], ['safe', '安全なパネル']], value: 'screen' },
  ],
  draw({ from, back }) {
    const { width, height, safe } = phones.landscape;
    const s = .148;
    const w = width * s;
    const h = height * s;
    const x = 160 - w / 2;
    const y = 16;
    const wrong = from === 'top';
    const py = wrong ? y + safe.y * s : y;
    const area = [x + safe.x * s, py, safe.width * s, safe.height * s] as const;
    const pen = new Pen(252).box(x, y, w, h, { tone: 'ink', fill: 'paper', weight: 4 }, 10);
    if (back === 'screen') pen.box(x + 2, y + 2, w - 4, h - 4, { tone: 'blue', fill: 'blue', soft: true, weight: 0 }, 8);
    else pen.box(...area, { tone: 'blue', fill: 'blue', soft: true, weight: 0 }, 1);
    pen.box(...area, { tone: wrong ? 'warn' : 'good', weight: 3, dash: true }, 1);
    pen.box(x + 4, y + h / 2 - 20, 8, 40, { fill: 'ink' }, 3).box(x + w / 2 - 40, y + h - 7, 80, 3, { fill: 'ink' }, 1);
    const bottom = py + safe.height * s;
    pen.box(134, bottom - 26, 52, 24, { tone: wrong ? 'warn' : 'accent', fill: 'paper', weight: 2.5 }, 4).text(160, bottom - 14, '入場', { bold: true, size: 13, tone: wrong ? 'warn' : 'accent' });
    pen.window(6, 170, 308, 'アンカーに入れた縦の値', wrong ? [['Min Y', '0.00', true], ['Max Y', '0.95', true]] : [['Min Y', '0.05'], ['Max Y', '1.00']]);
    return {
      pen,
      head: wrong ? '「入場」が、下の操作線に重なる' : back === 'safe' ? '操作はよけたが、背景の端が空いた' : '操作は内側、背景は端まで',
      note: wrong ? '上から測ったと思い込むと、空ける側が逆になります。safeArea の y は、画面の下から測った数です。'
        : back === 'safe' ? '下から測ったので、操作線はよけられました。背景まで安全なパネルに入れると、端に何もない帯が残ります。' : '下から 50 空けたので、操作線をよけました。背景は別の親なので、画面の端まで届いています。',
    };
  },
});

export const scenes = { anchor, pivot, stretch, scaler, safe, corner, collide, finger, group, origin };
