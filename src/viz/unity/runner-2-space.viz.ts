import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { palette, type Tone } from '../_lib/palette';
import { canvas, label, arrow } from '../_lib/svg';

type Drawing = ReturnType<typeof drawing>;
function drawing(stage: HTMLElement, width: number, description: string) {
  const scale = width / 280;
  const svg = canvas(stage, width, 300 * scale, description);
  return {
    text(x: number, y: number, text: string, tone?: Tone) {
      label(svg, x * scale, y * scale, text, { size: 13 * scale, align: 'middle', tone });
    },
    rect(x: number, y: number, w: number, h: number, tone: Tone) {
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      for (const [key, value] of Object.entries({ x: x * scale, y: y * scale, width: w * scale, height: h * scale }))
        rect.setAttribute(key, String(value));
      rect.setAttribute('fill', `color-mix(in srgb, ${palette[tone]} 20%, var(--viz-surface))`);
      rect.setAttribute('stroke', palette[tone]);
      rect.setAttribute('stroke-width', '2');
      svg.append(rect);
    },
    arrow(x: number, y: number, a: number, b: number, tone: Tone) {
      arrow(svg, x * scale, y * scale, a * scale, b * scale, tone);
    },
  };
}

function opening(d: Drawing, step: number) {
  d.rect(30, 220, 100, 35, 'reference');
  d.rect(130, 60, 120, 35, 'reference');
  d.rect(130, 220, 120, 35, 'reference');
  d.text(75, 274, '床 Y = 0');
  d.text(194, 40, '天井 Y = 4');
  const x = step === 0 ? 60 : 110;
  d.rect(x, 180, 40, 40, 'value');
  d.text(77, 159, '半幅0.5', 'value');
  if (step >= 1) {
    d.arrow(130, 150, 130, 100, 'neutral');
    d.text(201, 132, '上端0.99');
    d.text(201, 198, '下端0.01');
  }
  d.text(140, 15, step === 2 ? '0.01〜0.99 は 0〜4 の中' : '次の足場に入る瞬間');
}

function pooling(d: Drawing, step: number) {
  d.text(140, 25, 'カメラが右へ進む');
  d.arrow(50, 60, 230, 60, 'value');
  for (let i = 0; i < 3; i++) {
    const moved = step === 2 && i === 0;
    const x = moved ? 206 : 16 + i * 64;
    d.rect(x, 125, 50, 95 - i * 15, i === 0 ? 'value' : 'reference');
    d.text(x + 25, 145, ['A', 'B', 'C'][i]!, i === 0 ? 'value' : 'reference');
  }
  if (step >= 1) {
    d.rect(76, 100, 180, 140, 'neutral');
    d.text(165, 262, '表示範囲 + 左右10');
  }
  d.text(140, 286, step === 2 ? 'A を返して、右端で使う' : step === 1 ? '右端が左境界より左なら返す' : 'A → B → C の順に保持');
}

function parallax(d: Drawing, step: number) {
  const zs = [80, 40, -10];
  const ranges = ['X 半幅51.45', 'X 半幅34.30', 'X 半幅12.86'];
  for (let i = 0; i <= step; i++) {
    const y = 65 + i * 80;
    d.rect(22 + i * 23, y, 236 - i * 46, 34, i === 2 ? 'value' : 'reference');
    d.text(140, y - 17, `Z = ${zs[i]}　${ranges[i]}`);
  }
  d.text(140, 282, '画角30°・横縦比1.6');
}

function jump(d: Drawing, step: number) {
  d.rect(20, 240, 240, 20, 'reference');
  d.text(140, 282, '床の高さ0、中心の高さ0.5');
  const y = [205, 160, 95][step]!;
  d.rect(50 + step * 60, y, 28, 28, 'value');
  d.arrow(64 + step * 60, y - 8, 64 + step * 60, y - 47, 'value');
  d.text(140, 25, ['接地中に押す', '短押しは0.1秒まで', '長押しは0.2秒まで'][step]!);
  d.text(140, 55, step === 0 ? '残り時間を0.2へ' : '加速100、加速が終わると重力40');
  if (step === 2) d.text(140, 205, '空中では X の速さを保つ');
}

function slowdown(d: Drawing, step: number) {
  d.rect(156, 140, 28, 28, 'warning');
  d.text(175, 113, '赤いブロック');
  const x = [55, 116, 190][step]!;
  d.rect(x, 140, 28, 28, 'value');
  d.text(140, 33, ['距離1は範囲の外', '距離0.999で接触', '同じ物には二度触れない'][step]!);
  d.text(140, 207, step === 0 ? '速さ5のまま' : '5 × 0.75 = 3.75');
  if (step === 2) {
    d.arrow(170, 180, 170, 239, 'warning');
    d.text(140, 265, '赤い物を隠して効果を一度にする');
  }
}

function gap(d: Drawing, step: number) {
  d.rect(15, 160, 80, 95, 'reference');
  if (step >= 1) d.rect(95, 40, 65, 215, 'neutral');
  if (step === 2) d.rect(160, 110, 100, 145, 'reference');
  d.text(55, 280, '床0');
  d.text(130, 280, '空白');
  d.text(210, 280, '床5');
  d.text(140, 20, ['幅10の足場', '空白も列の部品', '次の床との差は最大5'][step]!);
  if (step >= 1) d.text(130, 73, '−100〜100');
  if (step === 2) d.arrow(80, 135, 170, 85, 'value');
}

function camera(d: Drawing, step: number) {
  const values = [0, 3.5, 7];
  const heights = [2, 4.5, 7];
  d.rect(25, 238, 230, 2, 'neutral');
  d.rect(25, 50, 2, 190, 'neutral');
  for (let i = 0; i <= step; i++) {
    const x = 30 + values[i]! * 29;
    const y = 238 - heights[i]! * 25;
    d.rect(x - 3, y - 3, 6, 6, 'value');
    d.text(x + (i === 0 ? 35 : -10), y - 18, `(${values[i]}, ${heights[i]})`);
    if (i > 0) d.arrow(x - 75, y + 48, x - 8, y + 6, 'reference');
  }
  d.text(140, 20, '走者Y + 2 → カメラY');
  d.text(140, 277, '低くても2、高くても7');
}

const modes = {
  opening: { title: '床と天井の間に入るか', notes: ['走者の中心はY=0.5、半幅は0.5です。', '次の足場へ入る瞬間だけ、判定の半幅を0.49にします。', '下端0.01と上端0.99が、床0から天井4の内側なので通れます。'], render: opening },
  pooling: { title: '建物を列から返す', notes: ['A・B・Cの順番をNextでつなぎ、左右の端だけ覚えます。', '左端の建物の右端が、表示範囲と余白の外へ出ました。', 'Aを非表示にして保管し、次に必要な建物として右端で使います。'], render: pooling },
  parallax: { title: '奥行きごとの表示範囲', notes: ['カメラZ=−40から、背景Z=80までは120です。半幅は約51.45です。', '中景Z=40までは80です。半幅は約34.30です。', '前景Z=−10までは30です。半幅は約12.86です。近い層ほど移動が大きく見えます。'], render: parallax },
  jump: { title: '長押しと短押しを分ける', notes: ['接地して押すと残り加速時間を0.2秒へ戻します。', 'すぐ離すと残り時間から0.1秒引きます。短押しでも少し上がります。', '押し続けると長く加速します。加速期間が終わってから重力で下がります。'], render: jump },
  slowdown: { title: '減速の境目と一度だけの効果', notes: ['距離の二乗が1より小さいときだけ接触です。距離1は含めません。', '距離0.999は内側です。速さ5を0.75倍して3.75にします。', 'ブロックを隠したので、次の更新では同じブロックで再び減速しません。'], render: slowdown },
  gap: { title: '空白にも通り道の幅を持たせる', notes: ['足場は横幅10です。床と天井の高さを持ちます。', '空白には表示する箱がありません。通れる高さだけ−100〜100として列へ入れます。', '次の足場の高さは前の高さから最大5まで変えます。列のつながりは空白にも続きます。'], render: gap },
  camera: { title: '追跡カメラの上下を穏やかにする', notes: ['入力の高さ0なら出力2です。これより低い位置へカメラを下げません。', '入力3.5は曲線の中間なので出力4.5です。', '入力7なら出力7です。両端の傾き0の曲線なので変化が穏やかになります。'], render: camera },
};

export default {
  title: 'Runner 2 の通路と時間',
  summary: '走者の判定、建物の再利用、遠近の幅を数で追います。',
  mount(el, ctx, props) {
    const key = props?.kind;
    const mode = typeof key === 'string' && Object.hasOwn(modes, key) ? modes[key as keyof typeof modes] : modes.opening;
    return mountPlayer(el, ctx, {
      title: mode.title, summary: mode.notes.join(' '), steps: () => mode.notes,
      render(stage, step, width) { mode.render(drawing(stage, width, mode.notes[step]!), step); },
    });
  },
} satisfies VizModule;
