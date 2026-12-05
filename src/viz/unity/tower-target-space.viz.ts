import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import { palette, type Tone } from '../_lib/palette';

const examples = {
  range: {
    title: '敵の太さまで足して射程を調べる',
    notes: ['塔の射程は2.5。敵の大きさが1なら、当たり判定の半径は0.125です。', '敵の中心が2.625離れていても、手前の端は2.5。射程の境界に触れています。', '敵の中心が2.75離れると、手前の端は2.625。射程に届かないため追跡をやめます。'],
  },
  tracking: {
    title: '射程内では同じ敵を追う',
    notes: ['塔は届く候補から無作為に一体を選びます。ここでは敵Aを覚えます。', '敵Bがより近くに来ても、敵Aが射程内にいる間は相手を変えません。', '敵Aが射程の外へ出たら、覚えていた相手を外します。もう一度探して、敵Bへ狙いを移します。'],
  },
  damage: {
    title: '経過時間の分だけ体力を減らす',
    notes: [
      '大きさ1の敵の体力は100。塔は1秒につき20の体力を減らします。',
      '0.25秒撃つと20×0.25=5。敵の体力は100−5=95になります。',
      'さらに0.75秒で15減り、合計1秒で体力は80になります。',
      'さらに4秒で80減り、合計5秒で体力は0になります。',
      '次の敵の更新で体力を調べ、0以下の敵を取り除きます。塔は次の相手を探せます。',
    ],
  },
};

function circle(svg: SVGSVGElement, x: number, y: number, radius: number, tone: Tone, filled = false) {
  const node = document.createElementNS(svg.namespaceURI, 'circle');
  for (const [key, value] of Object.entries({ cx: x, cy: y, r: radius,
    fill: filled ? palette[tone] : 'none', stroke: palette[tone], 'stroke-width': 2 })) {
    node.setAttribute(key, String(value));
  }
  svg.append(node);
}

export default {
  title: '塔が敵を見つけて撃つ',
  summary: '射程の境目、追跡相手の維持、秒数に合わせた体力の減り方を具体的な数で追います。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? props.kind as keyof typeof examples : 'range';
    const example = examples[kind];
    return mountPlayer(el, ctx, {
      title: example.title,
      summary: example.notes.join(' '),
      steps: () => example.notes,
      render(stage, step, width) {
        const radius = Math.min((width - 55) / 2, 180);
        const height = kind === 'damage' ? 325 : 2 * radius + 155;
        const svg = canvas(stage, width, height, example.notes[step]!);
        if (kind === 'damage') {
          const health = [100, 95, 80, 0, 0][step]!;
          const margin = 18;
          const barWidth = width - margin * 2;
          label(svg, width / 2, 24, ['射撃前', '0.25秒後', '合計1秒後', '合計5秒後', '次の敵の更新'][step]!, { align: 'middle', bold: true });
          box(svg, margin, 65, barWidth, 62, [], 'neutral');
          if (health > 0) box(svg, margin, 65, barWidth * health / 100, 62, [], 'value');
          label(svg, width / 2, 96, `体力 ${health} / 100`, { align: 'middle', bold: true });
          const unit = Math.min(width / 6, 75);
          const beamY = 155 + unit / 2;
          box(svg, width / 2 - unit * 2.2, 155, unit, unit, ['塔'], 'accent');
          if (step < 4) {
            box(svg, width / 2 + unit * 1.2, 155, unit, unit, ['敵'], health > 0 ? 'reference' : 'warning');
            arrow(svg, width / 2 - unit * 1.05, beamY, width / 2 + unit * 1.1, beamY, 'warning');
          } else {
            label(svg, width / 2 + unit * 1.7, beamY, '取り除く', { align: 'middle', tone: 'warning' });
          }
          label(svg, width / 2, height - 60, ['毎秒20のダメージ', '20 × 0.25 = 5', '20 × 0.75 = 15', '20 × 4 = 80', '体力0以下を回収'][step]!, { align: 'middle', bold: true });
          label(svg, width / 2, height - 31, ['まだ体力は減っていない', '100 − 5 = 95', '95 − 15 = 80', '80 − 80 = 0', '次の射撃へ進む'][step]!, { align: 'middle' });
          return;
        }

        const unit = radius / 2.5;
        const centerX = width / 2 - (kind === 'range' ? unit * 0.2 : 0);
        const centerY = 30 + radius;
        circle(svg, centerX, centerY, radius, 'accent');
        box(svg, centerX - 17, centerY - 17, 34, 34, ['塔'], 'accent');
        label(svg, width / 2, 15, '上から見たX・Z平面', { align: 'middle', size: 12 });
        if (kind === 'range') {
          const distance = [2.5, 2.625, 2.75][step]!;
          const targetX = centerX + distance * unit;
          const tone = step === 2 ? 'warning' : 'value';
          circle(svg, targetX, centerY, 0.125 * unit, tone, true);
          arrow(svg, centerX + 20, centerY + 35, targetX, centerY + 35, 'reference');
          label(svg, width / 2, centerY + radius + 28, `中心まで ${distance}`, { align: 'middle', bold: true });
          label(svg, width / 2, height - 63, '中心の許容距離 = 2.5 + 0.125', { align: 'middle' });
          label(svg, width / 2, height - 37, step === 2 ? '2.75 > 2.625 → 射程の外' : `${distance} ≤ 2.625 → 射程の内側`, { align: 'middle', tone, bold: true });
        } else {
          const aX = centerX + unit * (step === 2 ? 2.7 : 1.6);
          const aY = centerY - unit * 0.5;
          const bX = centerX - unit * 0.7;
          const bY = centerY + unit * 0.6;
          circle(svg, aX, aY, 11, step === 2 ? 'neutral' : 'reference', true);
          label(svg, aX - 5, aY - 25, '敵A', { align: 'middle', size: 12 });
          if (step > 0) {
            circle(svg, bX, bY, 11, 'value', true);
            label(svg, bX, bY + 25, '敵B', { align: 'middle', size: 12 });
          }
          arrow(svg, centerX + (step === 2 ? -17 : 17), centerY + (step === 2 ? 17 : -5), step === 2 ? bX + 10 : aX - 12, step === 2 ? bY - 8 : aY + 4, 'warning');
          label(svg, width / 2, height - 61, step === 2 ? 'Aの追跡に失敗 → 検索する' : 'Aの追跡に成功 → 撃ち続ける', { align: 'middle', bold: true });
          label(svg, width / 2, height - 35, step === 2 ? '次の相手は敵B' : '新しい検索は省く', { align: 'middle' });
        }
      },
    });
  },
} satisfies VizModule;
