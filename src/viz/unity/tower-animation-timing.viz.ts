import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const blendTimes = [0, 0.05, 0.1, 0.15, 0.2];
const blendNotes = blendTimes.map((time) => {
  const next = Math.min(1, time * 5);
  return `切り替えから${time}秒。登場の割合は${Math.round((1 - next) * 100)}%、移動は${Math.round(next * 100)}%です。二つを足すと100%になります。`;
});

function renderBlend(stage: HTMLElement, step: number, width: number) {
  const time = blendTimes[step]!;
  const nextWeight = Math.min(1, time * 5);
  const svg = canvas(stage, width, 450, blendNotes[step]!);
  const barWidth = width - 40;
  label(svg, width / 2, 27, `切り替えから ${time.toFixed(2)} 秒`, { align: 'middle', bold: true });
  label(svg, 20, 71, '前の動き・登場', { bold: true });
  box(svg, 20, 94, barWidth, 48, [], 'neutral');
  if (nextWeight < 1) box(svg, 20, 94, barWidth * (1 - nextWeight), 48, [], 'reference');
  label(svg, width / 2, 118, `${Math.round((1 - nextWeight) * 100)}%`, { align: 'middle', bold: true });
  label(svg, 20, 183, '次の動き・移動', { bold: true });
  box(svg, 20, 206, barWidth, 48, [], 'neutral');
  if (nextWeight > 0) box(svg, 20, 206, barWidth * nextWeight, 48, [], 'value');
  label(svg, width / 2, 230, `${Math.round(nextWeight * 100)}%`, { align: 'middle', bold: true });
  arrow(svg, width / 2, 270, width / 2, 312);
  box(svg, 20, 326, barWidth, 78,
    [`次の割合 ${time.toFixed(2)} × 5 = ${nextWeight.toFixed(2)}`,
      `前の割合 1 − ${nextWeight.toFixed(2)} = ${(1 - nextWeight).toFixed(2)}`], 'accent');
  label(svg, width / 2, 430, '二つの姿をこの割合で混ぜる', { align: 'middle' });
}

export default {
  title: '敵の動きの切り替えと回収',
  summary: '0.2秒の動きの切り替えと、登場から移動、到着や撃破、回収までを追います。',
  mount(el, ctx, props = {}) {
    const states = props.kind === 'states';
    let dying = false;
    const stateNotes = () => [
      '登場は0.5秒です。敵の姿を見せますが、道を進めず、狙い点の当たり判定も止めています。',
      '登場が終わると移動を始めます。狙い点を有効にし、塔から撃てるようにします。',
      dying ? '体力が0以下になると倒れる動きへ移ります。狙い点を止め、プレイヤーの体力は減らしません。'
        : '目的地に着くと退場へ移ります。狙い点を止め、その場でプレイヤーの体力を1減らします。',
      dying ? '倒れ始めて0.5秒。1秒の倒れる動きに、残り0.5秒で縮む動きを重ねます。'
        : '到着から0.5秒。退場の姿を見せ続けます。同じ一体の突破をもう一度数えません。',
      '1秒の退場が終わると、敵を一覧から回収します。最後の敵なら、次の更新で勝敗の条件を調べます。',
    ];
    return mountPlayer(el, ctx, {
      title: states ? '姿を見せる時間と狙える時間' : '0.2秒かけて二つの動きを混ぜる',
      summary: states ? stateNotes().join(' ') : blendNotes.join(' '),
      steps: () => states ? stateNotes() : blendNotes,
      setup: states ? (controls, reset) => {
        const field = document.createElement('label');
        field.textContent = '移動の終わりは ';
        const select = document.createElement('select');
        for (const [value, text] of [['outro', '目的地へ着く'], ['dying', '体力が0になる']]) {
          const option = document.createElement('option');
          option.value = value!;
          option.textContent = text!;
          select.append(option);
        }
        select.addEventListener('change', () => { dying = select.value === 'dying'; reset(); });
        field.append(select);
        controls.append(field);
      } : undefined,
      render(stage, step, width) {
        if (!states) { renderBlend(stage, step, width); return; }
        const notes = stateNotes();
        const svg = canvas(stage, width, 480, notes[step]!);
        const names = ['登場中', '移動中', dying ? '倒れ始め' : '目的地に到着', '退場から0.5秒', '回収'];
        label(svg, width / 2, 26, names[step]!, { align: 'middle', bold: true });
        const floor = 185;
        arrow(svg, 24, floor, width - 24, floor);
        if (step < 4) {
          const size = step === 0 ? 28 : step === 3 ? 30 : 50;
          const y = step === 3 && !dying ? floor - 110 : floor - size;
          box(svg, width / 2 - size / 2, y, size, size, [], step === 1 ? 'value' : 'reference');
          label(svg, width / 2, 221, step === 1 ? '狙い点 有効' : '狙い点 無効', { align: 'middle', bold: true });
        } else {
          label(svg, width / 2, 131, '姿も一覧から取り除く', { align: 'middle' });
          label(svg, width / 2, 221, '盤面の敵が一体減る', { align: 'middle', bold: true });
        }
        box(svg, 18, 260, width - 36, 70,
          [step === 1 ? '塔から狙える' : '塔から狙えない', step === 1 ? '道に沿って進む' : step === 0 ? '登場の終わりを待つ' : '道を進む処理は止まる'],
          step === 1 ? 'value' : 'neutral');
        box(svg, 18, 365, width - 36, 74,
          [step >= 2 && !dying ? '到着時に体力を1減らす' : 'プレイヤーの体力は減らさない',
            step < 2 ? 'まだ退場していない' : step === 4 ? '退場の動きは終了' : dying ? '倒れる動きが終わるまで残す' : '退場中に同じ突破を数えない'], 'accent');
      },
    });
  },
} satisfies VizModule;
