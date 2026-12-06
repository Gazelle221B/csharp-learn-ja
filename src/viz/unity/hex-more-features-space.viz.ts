import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import { dot, shape, type Point } from './hex-surface-shapes';

const examples = {
  tower: {
    title: '壁の角へ塔を置き、根元を地面へ入れる',
    notes: [
      '横から見た辺の高さは0と3です。前回のWallLerpは低い側から1/3進み、壁の根元をY=1へ置きました。',
      '今回はWallYOffset=-1を足します。根元は1−1=0です。WallHeightを3から4へ増やすと、上端は前回と同じY=4を保てます。',
      '塔は角の壁の左端と右端の平均へ置きます。左右のセルの標高が同じ角だけを候補にし、傾いた壁へ塔を立てるのを避けます。',
      '候補の位置から読んだ抽選値Eを0.5と比べます。0.49なら置き、0.50なら置きません。同じ位置と種なら同じ結果です。',
    ],
    captions: [['前回の根元 Y=1', '低い側から1/3'], ['今回の根元 Y=0 / 上端Y=4', '−1下げ、高さを4へ'], ['塔は角の壁の中間', '左右の標高が同じ所に限る'], ['E < 0.5 の角へ置く', '0.49は採用 / 0.50は見送る']],
  },
  bridge: {
    title: '両岸の道の中心へ橋を合わせる',
    notes: [
      '真上から見ます。形をゆらした後の道の中心をA=(0,0,0)、B=(6,0,8)とします。二点の間に川があります。',
      '橋の中心は(A+B)/2=(3,0,4)です。横へずらす代わりに、両岸の中心を平均して置きます。',
      '橋の前方向をB−A=(6,0,8)へ向けます。橋の元の長さ7に対し、両岸の距離√(6²+8²)=10なので、Z方向の倍率は10÷7≈1.429です。',
      '両岸に道がある場合に、一セルにつき一度だけ橋を作ります。片岸にしか道がない場合は、川へ突き出す橋を作りません。',
    ],
    captions: [['道の中心 AとBを受け取る', 'ゆらぎを加えた後の二点'], ['中心 (3,0,4)', 'AとBのちょうど中間'], ['前方向 B−A / 倍率 10÷7', '元の長さ7を距離10へ伸ばす'], ['両岸に道 / 一セル一つ', '川の上に重複して作らない']],
  },
  special: {
    title: '特別な飾りが一セルを使う規則',
    notes: [
      '特別番号0は指定なし、1・2・3は三つのプレハブです。番号2なら配列の2−1=1番をセルの中心へ置きます。',
      '特別番号があるセルでは、小さな建物・畑・植物の候補を見送ります。密度の数値は残るので、番号0へ戻すと通常の飾りを作り直せます。',
      '特別番号を付けたら六方向の道を両側から消します。後から道を引くときも、どちらかのセルが特別なら追加を見送ります。',
      '川があるセルには特別番号を付けません。後から川を流したら入口側と出口側の特別番号を0へ戻します。水没中は番号を残して表示を止めます。',
    ],
    captions: [['番号2 → 配列の1番', '中心へ一つだけ置く'], ['小さな飾りを見送る', '密度の記録は残す'], ['道を両側から消す', '隣から追加する場合も確認'], ['川が通ると番号0へ', '水没中は表示を止める']],
  },
};

function drawTower(svg: SVGSVGElement, width: number, step: number) {
  const mid = width / 2;
  const y = (value: number) => 285 - value * 43;
  shape(svg, [[25, y(0)], [width - 25, y(3)], [width - 25, y(0)]], 'neutral', 12);
  const bottom = step === 0 ? 1 : 0;
  shape(svg, [[mid - 18, y(bottom)], [mid + 18, y(bottom)], [mid + 18, y(4)], [mid - 18, y(4)]], 'heap', 35);
  label(svg, 15, 311, '地面 Y=0', { size: 12 });
  label(svg, width - 15, 135, '地面 Y=3', { size: 12, align: 'end' });
  label(svg, mid, 94, '壁の上 Y=4', { size: 12, align: 'middle' });
  dot(svg, [mid, y(bottom)], 'reference');
  label(svg, mid - 27, y(bottom) - 8, `根元 Y=${bottom}`, { size: 12, align: 'end' });
  if (step >= 2) {
    shape(svg, [[mid - 35, y(0)], [mid + 35, y(0)], [mid + 35, y(4.8)], [mid - 35, y(4.8)]], 'reference', 24);
    label(svg, mid, 54, '標高が同じ二セルの間に塔', { size: 12, align: 'middle' });
  }
  if (step === 3) label(svg, mid, 327, 'E=0.49 < 0.5 → 塔を置く', { size: 12, align: 'middle' });
}

function drawBridge(svg: SVGSVGElement, width: number, step: number) {
  const mid = width / 2;
  const scaleX = Math.min(22, (width - 112) / 6);
  const a: Point = [mid - 3 * scaleX, 290];
  const b: Point = [mid + 3 * scaleX, 80];
  const strip = (start: Point, end: Point, half: number): Point[] =>
    [[start[0] - half, start[1]], [start[0] + half, start[1]],
      [end[0] + half, end[1]], [end[0] - half, end[1]]];
  shape(svg, [[25, 149], [width - 25, 149], [width - 25, 222], [25, 222]], 'reference', 25);
  label(svg, 15, 188, '川', { size: 12 });
  shape(svg, strip([b[0] + scaleX, 30], [b[0] - scaleX * 1.4, 130], 12), 'heap', 24);
  shape(svg, strip([a[0] + scaleX * 1.4, 238], [a[0] - scaleX, 330], 12), 'heap', 24);
  dot(svg, a, 'value'); dot(svg, b, 'value');
  label(svg, a[0] + 18, a[1], 'A (0,0,0)', { size: 12 });
  label(svg, b[0] - 8, b[1] - 20, 'B (6,0,8)', { size: 12, align: 'end' });
  if (step >= 1) {
    dot(svg, [mid, 185], 'heap');
    label(svg, mid + 25, 190, '中心(3,0,4)', { size: 12 });
  }
  if (step >= 2) {
    shape(svg, strip(b, a, 11), 'heap', 50);
    arrow(svg, a[0] - 18, a[1], b[0] - 18, b[1], 'heap');
    label(svg, 15, 319, '距離 √(6²+8²) = 10', { size: 12 });
  }
  if (step === 3) label(svg, mid, 48, '橋を作る担当方向は一つ', { size: 12, align: 'middle' });
}

function drawSpecial(svg: SVGSVGElement, width: number, step: number) {
  const mid = width / 2;
  const hex: Point[] = [[mid, 62], [mid + 90, 114], [mid + 90, 218], [mid, 270], [mid - 90, 218], [mid - 90, 114]];
  shape(svg, hex, 'neutral', 12);
  shape(svg, [[mid - 29, 128], [mid + 29, 128], [mid + 29, 202], [mid - 29, 202]], 'heap', 40);
  label(svg, mid, 164, '番号2', { size: 12, align: 'middle' });
  if (step === 0) label(svg, mid, 310, '中心 → プレハブ配列[1]', { size: 12, align: 'middle' });
  if (step === 1) {
    for (const x of [-58, 58]) {
      dot(svg, [mid + x, 202], 'neutral');
      label(svg, mid + x, 233, '見送る', { size: 12, align: 'middle' });
    }
  }
  if (step === 2) {
    shape(svg, [[25, 166], [mid - 90, 166]], 'reference');
    label(svg, mid, 310, '道は隣の反対側の印も消す', { size: 12, align: 'middle' });
  }
  if (step === 3) {
    shape(svg, [[20, 157], [width - 20, 157], [width - 20, 175], [20, 175]], 'reference', 65);
    label(svg, mid, 310, '川を追加 → 特別番号0', { size: 12, align: 'middle' });
  }
}

export default {
  title: '塔・橋・特別な飾りの置き場所',
  summary: '壁の根元、二点の間へ置く橋、セル全体を使う飾りの条件を追います。',
  mount(el, ctx, props = {}) {
    const kind = props.kind === 'bridge' || props.kind === 'special' ? props.kind : 'tower';
    const example = examples[kind];
    const draw = { tower: drawTower, bridge: drawBridge, special: drawSpecial }[kind];
    return mountPlayer(el, ctx, {
      title: example.title, summary: example.notes.join(' '), steps: () => example.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 420, example.notes[step]!);
        draw(svg, width, step);
        box(svg, 12, 348, width - 24, 58, example.captions[step]!, 'heap');
      },
    });
  },
} satisfies VizModule;
