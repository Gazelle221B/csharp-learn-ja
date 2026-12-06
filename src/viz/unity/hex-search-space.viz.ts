import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import { shape, type Point } from './hex-surface-shapes';
import type { Tone } from '../_lib/palette';

const examples = {
  coordinates: {
    title: '同じ行の四歩を三つの座標で数える',
    notes: [
      '列3・行4のセルは、X=3−4÷2=1、Z=4です。Y=−X−Zなので、三つの座標は(1,−5,4)になります。',
      '列7・行4のセルは(5,−9,4)です。横へ一歩進むたびにXが1増え、Yが1減り、Zは同じです。',
      '二つのセルの差を絶対値で数えます。Xの差は4、Yの差は4、Zの差は0です。合計は8になります。',
      '一歩で二つの数が1ずつ変わるので、合計8を2で割ります。地形を考えない最短の歩数は4です。',
    ],
  },
  frontier: {
    title: '近い輪から順番に距離を広げる',
    notes: [
      '中央の開始セルを0にし、まだ届いていないセルは空欄にします。候補の列には開始セルだけを入れます。',
      '中央を取り出します。六方向の隣を1にして、見つけた順に候補の末尾へ入れます。',
      '距離1の候補を順に取り出します。その先にある未訪問セルへ2を入れます。距離1の候補が先に並んでいます。',
      '距離2の輪まで届きました。通れる辺を一歩1で数える間は、初めて届いたときの値が最短です。',
    ],
  },
  costs: {
    title: '同じ隣でも一歩の費用が変わる',
    notes: [
      '道のある辺を渡る費用は1です。道を通るときは、隣の建物・畑・植物の段階を加えません。',
      '道のない平地を渡る費用は5です。坂を渡る費用は10です。まず辺の高さの差で基本の費用を選びます。',
      '入るセルの建物2・畑1・植物3を足します。道のない平地なら5+2+1+3=11です。出るセルの値は足しません。',
      '水中セルと標高差2以上の崖は通れません。囲む印が違う辺も道がなければ通れません。道のある門は費用1です。',
    ],
  },
  relaxation: {
    title: '先に見つけた費用5を2へ直す',
    notes: [
      '三つの隣り合うセルA・B・Cを見ます。A→Cは道なしの平地で費用5、A→BとB→Cは道があり費用1です。',
      'Aを調べると、Bには1、Cには5が入ります。候補を費用順にするとBが先頭です。Cの5はまだ確定していません。',
      'Bを取り出し、Cへの費用を計算します。A→Bの1にB→Cの1を足すと2です。記録済みの5より小さくなります。',
      'Cの費用を2へ直して候補を並べ直します。次に取り出すCの費用2が確定します。見つけた瞬間に確定させない理由です。',
    ],
  },
  path: {
    title: '六辺の道を目的地から逆にたどる',
    notes: [
      '開始は列3・行4、目的地は列7・行4です。同じ行を四辺進む道なし平地なら、費用は4×5=20です。',
      '一行上の道を通ります。(3,4)→(3,5)→(4,5)→(5,5)→(6,5)→(7,5)→(7,4)の六辺で、費用は6です。',
      '各セルは直前のセルを覚えます。目的地の直前は(7,5)、その前は(6,5)です。費用を更新するときに直前の記録も直します。',
      '目的地から直前の記録を六回たどると開始へ戻れます。逆向きに集めたセルを並べ直すと、開始からの道筋になります。',
    ],
  },
  heuristic: {
    title: 'ここまでの費用と残りの最小歩数を足す',
    notes: [
      '目的地まで地形を無視して三歩のセルを考えます。一歩の最小費用は道の1なので、残り費用は少なくとも3です。',
      '撮影した盤の列4・行5なら、ここまでの費用2に残り三歩を足して優先度5です。列4・行4なら、ここまで5に残り三歩を足して8です。',
      '優先度5の候補を8の候補より先に取り出します。残りの見積もりは、すべての辺が道だと仮定した小さめの値です。',
      '目的地の残り歩数は0です。目的地を最小優先度として取り出したら、そこまでの費用を確定して探索を終えられます。',
    ],
  },
  buckets: {
    title: '同じ優先度の候補を鎖でつなぐ',
    notes: [
      '優先度の番号を棚の番号にします。棚5にはA、棚6にはCが入っています。空の棚は飛ばして使います。',
      '優先度5のBを追加します。Bの「同じ優先度の次」をAにし、棚5の先頭をBへ変えます。',
      '最小の空でない棚5からBを取り出します。棚5の先頭をBの次のAへ替えるので、Aの記録が残ります。',
      '次は棚5のA、その次は棚6のCです。同じ優先度では後から入れた候補を先に取り出す、原文と同じ順番です。',
    ],
  },
  change: {
    title: '小さくなった優先度の棚へ移す',
    notes: [
      '棚8にA→B→Cという鎖があります。Bまでの費用が小さくなり、Bの優先度が8から5へ変わったとします。',
      '古い棚8でBを探します。Aの次をBの次のCへ替えれば、棚8はA→Cになります。',
      'Bを新しい棚5へ入れます。棚5の先頭だったDをBの次にし、先頭をBへ替えます。',
      '候補の数は移動前と同じです。古い棚にもBを残すと二回取り出すので、外してから新しい棚へ入れます。',
    ],
  },
};

function hex(svg: SVGSVGElement, x: number, y: number, r: number, text: string, tone: Tone) {
  const points: Point[] = Array.from({ length: 6 }, (_, i) => {
    const a = (i * 60 - 30) * Math.PI / 180;
    return [x + Math.cos(a) * r, y + Math.sin(a) * r];
  });
  shape(svg, points, tone, 14);
  label(svg, x, y, text, { align: 'middle', bold: true, size: 13 });
}

function drawCoordinates(svg: SVGSVGElement, width: number, step: number) {
  const gap = (width - 52) / 4;
  for (let i = 0; i < 5; i++) {
    const x = 26 + gap * i;
    hex(svg, x, 152, gap * .54, String(i + 1), i === 0 || i === 4 ? 'reference' : 'neutral');
    label(svg, x, 215, String(-5 - i), { align: 'middle', size: 12 });
    label(svg, x, 246, '4', { align: 'middle', size: 12 });
  }
  label(svg, width / 2, 63, '列3 → 列7 / どちらも行4', { align: 'middle', size: 12 });
  label(svg, width / 2, 99, '六角形の中はX / 下はY、Z', { align: 'middle', size: 12 });
  box(svg, 14, 284, width - 28, 72, step < 2
    ? ['開始 (1,−5,4)', '目的地 (5,−9,4)'] : ['|1−5| + |−5+9| + |4−4| = 8', step === 2 ? '一歩で二つの数が変わる' : '8 ÷ 2 = 4歩'], 'reference');
}

function drawFrontier(svg: SVGSVGElement, width: number, step: number) {
  const r = Math.min(27, (width - 30) / 8.7);
  for (let z = -2; z <= 2; z++) {
    for (let x = -2; x <= 2; x++) {
      const d = (Math.abs(x) + Math.abs(z) + Math.abs(x + z)) / 2;
      if (d > 2) continue;
      const visited = d <= Math.min(step, 2);
      hex(svg, width / 2 + (x + z / 2) * r * Math.sqrt(3), 193 - z * r * 1.5,
        r, visited ? String(d) : '·', d === 0 ? 'reference' : visited ? 'value' : 'neutral');
    }
  }
  label(svg, width / 2, 50, '各辺を同じ一歩として数える', { align: 'middle', size: 12 });
  box(svg, 14, 307, width - 28, 61,
    [step === 0 ? '候補 [開始0]' : step === 1 ? '候補 [1,1,1,1,1,1]' : '距離1を先に取り出す', step >= 2 ? 'その後に距離2の輪へ' : '取り出すのは列の先頭'], 'value');
}

function drawTriangle(svg: SVGSVGElement, width: number, step: number) {
  const a: Point = [44, 257];
  const b: Point = [width / 2, 121];
  const c: Point = [width - 44, 257];
  shape(svg, [a, b, c, a], 'neutral', 0);
  label(svg, (a[0] + b[0]) / 2 - 10, 179, '道1', { size: 12, align: 'middle' });
  label(svg, (b[0] + c[0]) / 2 + 10, 179, '道1', { size: 12, align: 'middle' });
  label(svg, width / 2, 280, '道なし5', { size: 12, align: 'middle' });
  hex(svg, ...a, 29, 'A 0', 'reference');
  hex(svg, ...b, 29, step > 0 ? 'B 1' : 'B', 'value');
  hex(svg, ...c, 29, step >= 2 ? 'C 2' : step === 1 ? 'C 5' : 'C', step >= 2 ? 'success' : 'heap');
  label(svg, width / 2, 47, step >= 2 ? '1 + 1 = 2 < 5' : '三セルはどれも隣り合う', { align: 'middle', size: 12 });
  box(svg, 14, 318, width - 28, 56,
    [step < 2 ? 'A→Cを見つけても確定は後' : 'Cの記録5を2へ更新', step === 3 ? '最小費用としてCを取り出す' : '候補を費用の順にする'], 'heap');
}

function drawCosts(svg: SVGSVGElement, width: number, step: number) {
  const entries = step === 0 ? [['道', '1'], ['隣の飾り', '足さない']]
    : step === 1 ? [['道なし平地', '5'], ['道なし坂', '10']]
    : step === 2 ? [['平地5 + 建物2', '7'], ['畑1 + 植物3', '合計11']]
    : [['水中・崖', '通れない'], ['囲みの境目', '道があれば1']];
  entries.forEach(([name, value], i) => {
    hex(svg, width / 2, 122 + i * 149, 46, value!, step === 3 ? 'warning' : 'value');
    label(svg, width / 2, 61 + i * 149, name!, { align: 'middle', size: 12 });
  });
  label(svg, width / 2, 356, '費用は入るセル側の値を足す', { align: 'middle', size: 12 });
}

function drawPath(svg: SVGSVGElement, width: number, step: number) {
  const gap = (width - 58) / 4.5;
  const pts: Point[] = [[29, 230], ...Array.from({ length: 5 }, (_, i): Point => [29 + (i + .5) * gap, 143]), [29 + 4 * gap, 230]];
  shape(svg, pts, 'value', 0);
  for (let i = 0; i < 7; i++) {
    const point = pts[i]!;
    hex(svg, ...point, Math.min(24, gap * .53), String(i), i === 0 || i === 6 ? 'reference' : 'value');
    if (step >= 2 && i > 0) {
      const previous = pts[i - 1]!;
      arrow(svg, point[0] + (previous[0] - point[0]) * .25, point[1] + (previous[1] - point[1]) * .25,
        previous[0] + (point[0] - previous[0]) * .25, previous[1] + (point[1] - previous[1]) * .25, 'reference');
    }
  }
  label(svg, width / 2, 59, '上の行の道は六辺 / 費用6', { align: 'middle', size: 12 });
  label(svg, width / 2, 287, '同じ行の道なしは四辺 / 費用20', { align: 'middle', size: 12 });
  box(svg, 14, 324, width - 28, 56, [step >= 2 ? '矢印は「どこから来たか」' : '数字は開始からの累計費用', step === 3 ? '6→5→4→3→2→1→0' : '開始0 / 目的地6'], 'reference');
}

function drawHeuristic(svg: SVGSVGElement, width: number, step: number) {
  const first = step === 0 ? ['残り三歩', '最小費用1 × 3 = 3'] : ['候補A 列4・行5', 'ここまで2 + 残り3 = 5'];
  box(svg, 18, 70, width - 36, 80, first, 'value');
  box(svg, 18, 185, width - 36, 80, ['候補B 列4・行4', 'ここまで5 + 残り3 = 8'], 'heap');
  if (step > 1) arrow(svg, width / 2, 162, width / 2, 177, 'reference');
  box(svg, 18, 300, width - 36, 74, step === 3
    ? ['目的地では残り0', '最小として取り出したら完了'] : ['5のAを8のBより先に調べる', '残りは小さめに見積もる'], 'reference');
}

function drawBuckets(svg: SVGSVGElement, width: number, step: number, change: boolean) {
  const lists = change
    ? step === 0 ? [['5', 'D'], ['8', 'A → B → C']] : step === 1 ? [['5', 'D'], ['8', 'A → C']]
      : [['5', 'B → D'], ['8', 'A → C']]
    : step === 0 ? [['5', 'A'], ['6', 'C']] : step === 1 ? [['5', 'B → A'], ['6', 'C']]
      : step === 2 ? [['5', 'A'], ['6', 'C']] : [['5', '空'], ['6', 'C']];
  lists.forEach(([priority, chain], i) => {
    box(svg, 16, 85 + i * 120, 51, 74, [priority!], 'heap');
    arrow(svg, 73, 122 + i * 120, 89, 122 + i * 120, 'reference');
    box(svg, 96, 85 + i * 120, width - 112, 74, [chain!], 'value');
  });
  label(svg, width / 2, 44, '左は棚番号 / 右は候補の鎖', { align: 'middle', size: 12 });
  box(svg, 16, 325, width - 32, 56, change
    ? [step < 2 ? 'Bを古い棚8の鎖から外す' : 'Bを新しい棚5の先頭へ', '移し替えても候補の数は同じ']
    : [step === 2 ? '取り出した候補はB' : step === 3 ? '次はA、その次はC' : '小さい棚の先頭を使う', '同じ棚は後入れ先出し'], 'reference');
}

export default {
  title: '六角形の距離と道筋を段階で追う',
  summary: '具体的なセル座標と費用を使い、距離の計算、探索の候補、費用の更新、道筋と優先度の棚を追います。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? props.kind as keyof typeof examples : 'coordinates';
    const example = examples[kind];
    return mountPlayer(el, ctx, {
      title: example.title, summary: example.notes.join(' '), steps: () => example.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 410, example.notes[step]!);
        if (kind === 'coordinates') drawCoordinates(svg, width, step);
        else if (kind === 'frontier') drawFrontier(svg, width, step);
        else if (kind === 'costs') drawCosts(svg, width, step);
        else if (kind === 'relaxation') drawTriangle(svg, width, step);
        else if (kind === 'path') drawPath(svg, width, step);
        else if (kind === 'heuristic') drawHeuristic(svg, width, step);
        else drawBuckets(svg, width, step, kind === 'change');
      },
    });
  },
} satisfies VizModule;
