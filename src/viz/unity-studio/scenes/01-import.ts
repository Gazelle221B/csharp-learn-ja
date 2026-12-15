import { Pen } from '../draw.ts';
import { scene } from '../lab.ts';

export const vaseMeters = (unit: number, factor: number, scale: number) => 30 * unit * factor * scale;
export const bottomOf = (y: number, height: number, percent: number) => y - height * percent / 100;
export const spriteSize = (pixels: number, perUnit: number) => pixels / perUnit;
/** 置いた物に上書きがあればそれを、なければプレハブの値を使う。 */
export const used = (prefab: number, own?: number) => own ?? prefab;

/** 展示台。点線はプレハブ（見本）を表す。 */
function table(pen: Pen, x: number, floor: number, cm: number, name: string, tone: 'muted' | 'blue' | 'earth', dash = false) {
  const top = floor - cm;
  pen.box(x - 32, top, 64, 10, { tone, fill: tone, soft: true, dash }, 2)
    .line(x - 24, top + 10, x - 24, floor, { tone, weight: 4, dash })
    .line(x + 24, top + 10, x + 24, floor, { tone, weight: 4, dash })
    .text(x, top - 14, `${cm} cm`, { tone, bold: true }).text(x, floor + 26, name, { tone, bold: true });
}

const sink = scene({
  title: '基準点を動かして、床に立たせる',
  alt: '高さ 40 センチの花瓶と床。基準点の高さに合わせて花瓶の底が上下する',
  controls: [
    { type: 'range', name: 'percent', label: '基準点の高さ（下から）', min: 0, max: 100, step: 10, value: 50, unit: '%' },
    { type: 'range', name: 'y', label: 'Position の y', min: 0, max: 40, step: 10, value: 0, unit: ' cm' },
  ],
  draw({ percent, y }) {
    const bottom = bottomOf(y, 40, percent);
    const floor = 176;
    const at = (cm: number) => floor - cm * 2;
    const pen = new Pen(354).window(6, 270, 308, 'Inspector で見る欄', [
      ['絵の Pivot', { 0: 'Bottom', 50: 'Center', 100: 'Top' }[percent] ?? `Custom 0.5, ${percent / 100}`, true],
      ['Transform の Position', `0, ${y / 100}, 0`],
    ])
      .text(16, at(40), '40 cm', { at: 'start', tone: 'muted', size: 13 })
      .line(64, at(40), 250, at(40), { tone: 'line', weight: 1, dash: true })
      .floor(floor).text(16, floor - 12, '床 0', { at: 'start', size: 13 });
    pen.vase(160, at(bottom), 80, bottom < 0 ? { tone: 'warn', fill: 'warn' } : {});
    pen.line(142, at(y), 178, at(y), { tone: 'accent', weight: 3 })
      .line(160, at(y) - 18, 160, at(y) + 18, { tone: 'accent', weight: 3 });
    pen.text(190, at(y) - 12, '基準点', { at: 'start', tone: 'accent', bold: true });
    return {
      pen,
      head: `花瓶の底 ${bottom} cm`,
      note: bottom < 0 ? `底が床より ${-bottom} cm 下です。基準点は、決めた Position のとおりの場所にあります。`
        : bottom > 0 ? `床から ${bottom} cm 浮いています。基準点を上げるか、Position の y を下げます。`
          : percent === 0 ? '底がちょうど床に着きました。基準点が底にあれば、y は 0 のままで済みます。'
            : '底は床に着きました。ただし、置くたびに y を足す手間が残ります。',
    };
  },
});

const scale = scene({
  title: '三つの数を掛けて、花瓶の高さを決める',
  alt: '1 メートルの箱と花瓶を並べ、花瓶の高さを比べる図',
  controls: [
    { type: 'pick', name: 'unit', label: 'ファイルの 30 をどう読むか', options: [['cm', '30 cm'], ['m', '30 m']], value: 'cm' },
    { type: 'range', name: 'factor', label: 'Scale Factor（ファイルの設定）', min: 1, max: 4, value: 1 },
    { type: 'range', name: 'size', label: 'Scale（置いた物）', min: 1, max: 4, value: 1 },
  ],
  draw({ unit, factor, size }) {
    const meters = vaseMeters(unit === 'cm' ? .01 : 1, factor, size);
    const px = 145 / Math.max(1.15, meters);
    const floor = 168;
    const pen = new Pen(318).floor(floor).window(6, 210, 308, 'Inspector で見る欄', [
      ['Convert Units', unit === 'cm' ? '1cm → 0.01m' : '1m → 1m', unit === 'm'],
      ['Scale Factor', factor, factor > 1], ['置いた物の Scale', `${size}, ${size}, ${size}`, size > 1],
    ]);
    pen.box(90 - px / 2, floor - px, px, px, { tone: 'earth', fill: 'earth', soft: true }, 1);
    pen.text(90, floor + 24, '1 m の箱', { tone: 'earth', bold: true });
    pen.vase(225, floor, meters * px).text(225, floor + 24, `花瓶 ${meters.toFixed(2)} m`, { tone: 'blue', bold: true });
    return {
      pen,
      head: `30 ${unit} × ${factor} × ${size} = ${meters.toFixed(2)} m`,
      note: unit === 'm' ? '箱が豆粒に見えるほど花瓶が大きくなりました。100 分の 1 にする前に、まず単位の読み違いを疑います。'
        : factor > 1 && size > 1 ? '二か所で大きくしています。片方だけ直しても、もう片方の倍率が残ります。'
          : factor > 1 ? 'ファイルの設定なので、この花瓶を使うすべての場所に効きます。'
            : size > 1 ? '大きくなるのは、この 1 個だけです。次に置く花瓶は 0.30 m のままです。'
              : '1 m の箱の 3 分の 1 に少し足りない高さです。',
    };
  },
});

const handle = scene({
  title: '矢印の表示場所と、本当の基準点',
  alt: '花瓶に重なる移動用の矢印と、基準点の位置を比べる図',
  controls: [
    { type: 'pick', name: 'show', label: 'Scene ビューの表示', options: [['pivot', 'Pivot'], ['center', 'Center']], value: 'center' },
    { type: 'pick', name: 'place', label: '本当の基準点', options: [['bottom', '底'], ['middle', '真ん中'], ['top', '上の端']], value: 'bottom' },
  ],
  draw({ show, place }) {
    const floor = 178;
    const spot = { bottom: floor, middle: floor - 65, top: floor - 130 }[place];
    const arrow = show === 'center' ? floor - 65 : spot;
    const pen = new Pen(268).floor(floor).vase(160, floor, 130)
      .window(6, 208, 308, 'Scene ビューの上のほう', [['矢印を出す場所', show === 'center' ? 'Center' : 'Pivot', show === 'center']]);
    pen.dot(160, spot, 7, { tone: 'earth', fill: 'earth' });
    pen.line(168, spot, 226, spot, { tone: 'earth', weight: 1, dash: true });
    pen.text(230, spot - 8, '基準点', { at: 'start', tone: 'earth', bold: true });
    pen.arrow(160, arrow, 160, arrow - 36, { tone: 'good', weight: 4 }).arrow(160, arrow, 108, arrow, { tone: 'accent', weight: 4 });
    pen.text(100, arrow - 10, '矢印', { at: 'end', tone: 'accent', bold: true });
    return {
      pen,
      head: arrow === spot ? '矢印と基準点が重なっている' : '矢印は、基準点とは別の場所に出ている',
      note: show === 'center' ? 'Center は、見えている形の真ん中に矢印を出します。ここだけ見て「基準点は真ん中だ」とは言えません。'
        : 'Pivot なら、矢印が本当の基準点に出ます。素材を疑う前に、この表示へ切り替えます。',
    };
  },
});

const override = scene({
  title: 'プレハブを直すと、どの台が変わるか',
  alt: 'プレハブの台と、そこから置いた A と B の台の高さを比べる図',
  controls: [
    { type: 'range', name: 'prefab', label: 'プレハブの高さ', min: 60, max: 120, step: 10, value: 80, unit: ' cm' },
    { type: 'pick', name: 'own', label: 'B だけの上書き', options: [['yes', '120 cm にした'], ['no', '外した']], value: 'yes' },
  ],
  draw({ prefab, own }) {
    const a = used(prefab);
    const b = used(prefab, own === 'yes' ? 120 : undefined);
    const floor = 170;
    const pen = new Pen(300).floor(floor, 112)
      .window(6, 214, 308, '置いた台 B の Inspector', [['高さ', b, own === 'yes'], ['明るさ', 5]]);
    table(pen, 48, floor, prefab, 'プレハブ', 'muted', true);
    table(pen, 160, floor, a, 'A', 'blue');
    table(pen, 262, floor, b, 'B', 'earth');
    if (own === 'yes') pen.line(222, floor - b - 4, 222, floor, { tone: 'accent', weight: 5 });
    return {
      pen,
      head: `A ${a} cm、B ${b} cm`,
      note: own === 'yes' ? 'B の左の太い線が上書きの印です。プレハブを動かしても、この高さだけは付いてきません。'
        : 'B もプレハブの高さを使います。A と B が、そろって変わります。',
    };
  },
});

const sprite = scene({
  title: '点の数が違う絵を、床の物差しで測る',
  alt: 'Unity の長さの物差しと、選んだ絵の高さを比べる図',
  controls: [
    { type: 'pick', name: 'pixels', label: '絵の縦の点の数', options: [['128', '128'], ['256', '256'], ['512', '512']], value: '256' },
    { type: 'range', name: 'perUnit', label: 'Pixels Per Unit', min: 100, max: 600, step: 50, value: 100 },
  ],
  draw({ pixels, perUnit }) {
    const size = spriteSize(+pixels, perUnit);
    const floor = 176;
    const px = 30;
    const side = size * px;
    const pen = new Pen(294).floor(floor).line(34, floor, 34, floor - 5 * px, { tone: 'earth' })
      .window(6, 212, 308, '絵の素材の Inspector', [['Texture Type', 'Sprite (2D and UI)'], ['Pixels Per Unit', perUnit, true]]);
    for (let i = 0; i <= 5; i++) {
      pen.line(34, floor - i * px, i % 5 ? 44 : 50, floor - i * px, { tone: 'earth' })
        .text(22, floor - i * px, i, { tone: 'earth', size: 13 });
    }
    pen.box(180 - side / 2, floor - side, side, side, { tone: 'blue', fill: 'blue', soft: true }, 2);
    pen.arrow(180 - side * .28, floor - side / 2, 180 + side * .3, floor - side / 2, { tone: 'accent', weight: Math.max(2, side / 18) });
    pen.text(180, floor + 22, '案内の矢印', { tone: 'blue', bold: true });
    return {
      pen,
      head: `${pixels} ÷ ${perUnit} = 高さ ${size.toFixed(2)}`,
      note: '左の目盛りは Unity の長さです。「1 の長さに何点並べるか」を増やすほど、同じ絵は小さく置かれます。',
    };
  },
});

const tiles = scene({
  title: '床の絵を 3 枚、すき間なく並べる',
  alt: '点線は幅 1 のマス。絵は各マスの中央に置き、両隣との重なりやすき間を比べる',
  controls: [
    { type: 'pick', name: 'ppu', label: 'Pixels Per Unit（絵の設定）', options: [['16', '16'], ['32', '32'], ['64', '64']], value: '64' },
    { type: 'pick', name: 'gap', label: 'Cell Gap の X（マスの間隔）', options: [['0', '0'], ['0.25', '0.25']], value: '0' },
  ],
  draw({ ppu, gap }) {
    const width = spriteSize(32, +ppu);
    const pitch = 1 + +gap;
    const space = pitch - width;
    const side = width * 64;
    const centers = [160 - pitch * 64, 160, 160 + pitch * 64];
    const pen = new Pen(252)
      .text(160, 19, '点線はマス、色のついた所は絵', { bold: true });
    for (const [i, x] of centers.entries()) {
      const tone = i === 1 ? 'earth' : 'blue';
      pen.box(x - side / 2, 106 - side / 2, side, side, { tone, fill: tone, soft: true }, 0);
      const r = side * .14;
      pen.points([[x - r, 106], [x, 106 - r], [x + r, 106], [x, 106 + r], [x - r, 106]], { tone, fill: tone });
    }
    for (const x of centers) {
      pen.box(x - 32, 74, 64, 64, { tone: 'ink', dash: true, weight: 1.5 }, 0);
    }
    pen.line(160 - pitch * 64, 181, 160 - pitch * 64, 193, { tone: 'muted' })
      .arrow(160 - pitch * 64, 187, 160, 187, { tone: 'muted' })
      .line(160, 181, 160, 193, { tone: 'muted' })
      .text(160, 209, `中心から中心までの長さ  ${pitch}`, { bold: true })
      .text(160, 234, `絵の幅  32 ÷ ${ppu} = ${width}`, { tone: 'blue', bold: true });
    return {
      pen,
      head: space === 0 ? 'ぴったり、すき間なし' : space > 0 ? `すき間 ${space}` : `重なり ${-space}`,
      note: width < 1 ? '絵がマスより小さくなっています。まず、絵の幅をマスの幅とそろえてみましょう。'
        : width > 1 ? '絵がマスの外まで広がっています。1 の長さに並べる点を増やすと、絵は小さくなります。'
          : space ? '絵とマスの幅は同じです。マスどうしが離れているので、マスの設定を見ます。'
            : '絵とマスの幅が等しく、マスの間隔も 0 です。隣り合う絵の端がそろいました。',
    };
  },
});

const panel = scene({
  title: '何を選ぶかで、直す相手が変わる',
  alt: '素材、プレハブ、置いた花瓶の一覧と、選んだ物の Inspector の略図',
  controls: [{ type: 'pick', name: 'pick', label: '選ぶ物', options: [['file', '素材のファイル'], ['prefab', 'プレハブ'], ['one', '置いた花瓶']], value: 'file' }],
  draw({ pick }) {
    const pen = new Pen(196)
      .window(6, 8, 130, 'Project', [['花瓶（素材）', '', pick === 'file'], ['花瓶（見本）', '', pick === 'prefab']])
      .window(6, 108, 130, 'Hierarchy', [['花瓶 1', '', pick === 'one'], ['花瓶 2', '']]);
    const rows: Record<typeof pick, [string, string, boolean?][]> = {
      file: [['Scale Factor', '1', true], ['Convert Units', '✓', true], ['', 'Apply']],
      prefab: [['Position', '0, 0, 0'], ['Scale', '1, 1, 1', true], ['材料', '陶器', true]],
      one: [['Overrides', '▼', true], ['Position', '2, 0, 1'], ['Scale', '1, 1, 1', true]],
    };
    pen.window(164, 44, 150, 'Inspector', rows[pick]).arrow(138, 92, 160, 92, { tone: 'accent', weight: 3 });
    return {
      pen,
      head: { file: '直すと、この素材を使う物が全部変わる', prefab: '直すと、この見本から置いた物が変わる', one: '直すと、花瓶 1 だけが変わる' }[pick],
      note: { file: '大きさの単位や基準点は、ここで直します。変えたあとの Apply も忘れずに。', prefab: '全部の花瓶に同じ材料や飾りを付けたいときは、ここです。', one: '場所や向きのように、1 個ずつ違ってよい値をここで決めます。' }[pick],
    };
  },
});

const apply = scene({
  title: 'Revert と Apply は、向きが反対',
  alt: 'プレハブと A と B の台の高さが、Revert と Apply でどう変わるかを示した図',
  controls: [{ type: 'pick', name: 'action', label: 'B を選んで押すもの', options: [['none', 'まだ押さない'], ['Revert', 'Revert'], ['Apply', 'Apply']], value: 'none' }],
  draw({ action }) {
    const prefab = action === 'Apply' ? 120 : 80;
    const b = action === 'Revert' ? 80 : 120;
    const floor = 170;
    const pen = new Pen(212).floor(floor, 112);
    table(pen, 48, floor, prefab, 'プレハブ', 'muted', true);
    table(pen, 160, floor, prefab, 'A', 'blue');
    table(pen, 262, floor, b, 'B', 'earth');
    if (action === 'none') pen.line(222, floor - 124, 222, floor, { tone: 'accent', weight: 5 });
    if (action === 'Revert') pen.path('M60 70C110 10 200 10 254 66', { tone: 'accent', weight: 3 }).arrow(250, 60, 256, 68, { tone: 'accent', weight: 3 });
    if (action === 'Apply') pen.path('M256 24C200 -2 112 -2 66 22', { tone: 'accent', weight: 3 }).arrow(72, 18, 60, 25, { tone: 'accent', weight: 3 });
    return {
      pen,
      head: `プレハブ ${prefab} cm、A ${prefab} cm、B ${b} cm`,
      note: { none: 'B の高さだけが上書きです。どちらを押すと A まで変わるでしょう。', Revert: 'プレハブの 80 cm が B へ写りました。A は動いていません。', Apply: 'B の 120 cm がプレハブへ写り、A まで高くなりました。' }[action],
    };
  },
});

type Cause = 'material' | 'light';
type Test = 'none' | 'same' | 'swap';
/** 暗く見える花瓶が、どちらの場所にあるか。初めは右。 */
export function darkSide(cause: Cause, test: Test) {
  if (cause === 'material') return { none: '右', same: 'なし', swap: '左' }[test];
  return '右';
}

const color = scene({
  title: '色が違うのは、花瓶のせいか、場所のせいか',
  alt: '左右に置いた同じ形の花瓶と、片方だけ暗く見える様子',
  controls: [
    { type: 'pick', name: 'cause', label: '仕込む原因', options: [['material', '花瓶 B の材料'], ['light', '右の場所の暗さ']], value: 'material' },
    { type: 'pick', name: 'test', label: '試すこと', options: [['none', '見るだけ'], ['same', '同じ材料を付ける'], ['swap', '場所を入れ替える']], value: 'none' },
  ],
  draw({ cause, test }) {
    const dark = darkSide(cause, test);
    const floor = 160;
    const pen = new Pen(206).floor(floor);
    if (cause === 'light' && test !== 'none') pen.box(184, 14, 116, floor - 14, { tone: 'muted', fill: 'muted', soft: true, weight: 1, dash: true }, 2);
    for (const [x, side] of [[92, '左'], [242, '右']] as const) {
      const name = (side === '左') === (test === 'swap') ? 'B' : 'A';
      pen.vase(x, floor, 112, dark === side ? { tone: 'ink', fill: 'shade', soft: false } : {});
      pen.text(x, floor + 28, `${side}に花瓶 ${name}`, { bold: true });
    }
    return {
      pen,
      head: `暗く見える花瓶: ${dark}`,
      note: test === 'none' ? '見るだけでは、どちらの原因でも同じ景色です。一つ試して、初めて分かれます。'
        : test === 'same' ? (cause === 'material' ? '材料をそろえたら色もそろいました。材料か、材料に入れた絵が原因です。' : '同じ材料でも右だけ暗いままです。花瓶の設定を直しても直りません。')
          : cause === 'material' ? '暗さが花瓶 B に付いて、左へ動きました。原因は花瓶の側にあります。' : '花瓶を替えても、暗いのは右のままです。光や影の当たり方を調べます。',
    };
  },
});

const signs = scene({
  title: '三つの絵に、同じ数を入れてみる',
  alt: '点の数が違う三枚の絵と、高さ 0.5 の目標の線',
  controls: [{ type: 'range', name: 'perUnit', label: '三つ共通の Pixels Per Unit', min: 200, max: 1100, step: 50, value: 250 }],
  draw({ perUnit }) {
    const floor = 170;
    const px = 58;
    const pen = new Pen(206).floor(floor);
    const sizes = [128, 256, 512].map((pixels) => spriteSize(pixels, perUnit));
    for (const [i, name] of ['矢印', '地図', '時計'].entries()) {
      const side = sizes[i]! * px;
      const x = [46, 128, 234][i]!;
      pen.box(x - side / 2, floor - side, side, side, { tone: 'blue', fill: 'blue', soft: true }, 2).text(x, floor + 24, name, { bold: true });
    }
    pen.line(8, floor - px / 2, 312, floor - px / 2, { tone: 'accent', weight: 2.5, dash: true }).text(8, floor - px / 2 - 12, '目標 0.5', { at: 'start', tone: 'accent', bold: true, size: 13 });
    return {
      pen,
      head: `高さ ${sizes.map((size) => size.toFixed(2)).join('、')}`,
      note: '同じ数を入れている限り、時計はいつも矢印の 4 倍です。線にそろえるには、絵ごとに違う数が要ります。',
    };
  },
});

const bench = scene({
  title: '1 m の Cube を、床に立たせる',
  alt: '床と、一辺 1 メートルの Cube。基準点は真ん中にある',
  controls: [{ type: 'range', name: 'y', label: 'Cube の Position の y', min: 0, max: 1, step: .25, value: 0 }],
  draw({ y }) {
    const floor = 160;
    const bottom = y - .5;
    const at = (value: number) => floor - value * 90;
    const pen = new Pen(220).floor(floor);
    pen.box(115, at(bottom + 1), 90, 90, { tone: bottom < 0 ? 'warn' : 'earth', fill: bottom < 0 ? 'warn' : 'earth', soft: true }, 1);
    pen.line(146, at(y), 174, at(y), { tone: 'accent', weight: 3 }).line(160, at(y) - 14, 160, at(y) + 14, { tone: 'accent', weight: 3 })
      .text(216, at(y) - 14, `y = ${y}`, { at: 'start', tone: 'accent', bold: true });
    pen.arrow(92, at(bottom), 92, at(bottom + 1), { tone: 'earth' }).text(84, at(bottom + .75), '1 m', { at: 'end', tone: 'earth', bold: true });
    return {
      pen,
      head: `Cube の底は ${bottom}`,
      note: bottom < 0 ? '基準点が真ん中にあるので、高さの半分から今の y を引いた分が床の下です。' : bottom === 0 ? '高さの半分だけ上げると、底が床にそろいます。素材の大きさを見比べる物差しになりました。' : '床から浮きました。半分の 0.5 より上げ過ぎています。',
    };
  },
});

const bundles = scene({
  title: '花瓶を取り出す前に、何を読み込む？',
  alt: '花瓶の形と模様の絵は別のファイル。読み込んだものに応じて、右の花瓶に模様がつく',
  controls: [
    { type: 'pick', name: 'loaded', label: '読み込んだ束', options: [['vase', '花瓶だけ'], ['pattern', '模様だけ'], ['both', '模様と花瓶']], value: 'vase' },
  ],
  draw({ loaded }) {
    const vase = loaded !== 'pattern';
    const pattern = loaded !== 'vase';
    const pen = new Pen(254);
    for (const [name, y, ready] of [['模様の絵', 9, pattern], ['花瓶の形', 92, vase]] as const) {
      const tone = ready ? 'blue' : 'muted';
      pen.box(6, y, 123, 65, { tone, fill: ready ? 'blue' : 'paper', soft: true, dash: !ready })
        .text(67, y + 20, name, { bold: true })
        .text(67, y + 44, ready ? '読込済み' : '未読込', { tone })
        .arrow(134, y + 32, 190, 81, { tone, dash: !ready });
    }
    if (vase) {
      pen.path('M 233 18 H 271 V 43 C 271 62 303 71 295 104 L 281 145 H 223 L 209 104 C 201 71 233 62 233 43 Z',
        { tone: 'earth', fill: 'earth', soft: true });
      if (pattern) {
        for (const x of [228, 252, 276]) {
          pen.points([[x - 9, 95], [x, 82], [x + 9, 95], [x, 108], [x - 9, 95]], { tone: 'blue', fill: 'blue' });
        }
      } else {
        pen.text(252, 95, '模様なし', { bold: true });
      }
    } else {
      pen.box(194, 18, 119, 127, { tone: 'muted', dash: true })
        .text(253, 82, '花瓶なし', { bold: true });
    }
    pen.window(6, 169, 308, '取り出す前の確認', [
      ['使う側', '花瓶の形', !vase],
      ['花瓶が使うもの', '模様の絵', !pattern],
    ]);
    return {
      pen,
      head: !vase ? '花瓶を取り出せない' : pattern ? '模様のついた花瓶がそろう' : '形はあるが、絵が足りない',
      note: !vase ? '絵を先に用意できました。続いて花瓶の束を読み込みましょう。'
        : pattern ? '先に絵を用意し、花瓶も読み込んでから取り出しました。ほかの花瓶がこの絵を使う間も、残しておきます。'
          : '花瓶の束を読んだだけでは、別の束に入れた絵まで用意されません。取り出す前に両方をそろえます。',
    };
  },
});

export const scenes = { bundles, sink, scale, handle, override, sprite, tiles, panel, apply, color, signs, bench };
