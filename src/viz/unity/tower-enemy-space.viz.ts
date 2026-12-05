import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import { palette, type Tone } from '../_lib/palette';

const examples = {
  boundaries: {
    title: '中心から境目へ、境目から境目へ',
    notes: ['一直線に並ぶ4マスを、速さ1で進みます。出現地点の中心をX=0とします。', '0.25秒後はX=0.25。最初の区間は長さ0.5なので、半分まで進んでいます。', '0.5秒後はX=0.5。次のマスへ入る境目です。ここで次の出口を読みます。', '1.5秒後はX=1.5。境目から境目までの長さ1を、1秒で進みました。', '最後はX=2.5の境目から目的地の中心X=3へ進みます。合計3秒で到着して消えます。'],
  },
  turns: {
    title: '曲がる道の長さに時間を合わせる',
    notes: ['北から東へ曲がります。半径0.5の円の4分の1を通るので、道の長さはπ÷4です。', '半分まで進むと45度回っています。速さ1なら約0.392699秒で、曲がり道の半分に着きます。', '90度まで進むと出口に着きます。約0.785398秒かかるため、直進と同じ速さを保てます。'],
  },
  offsets: {
    title: '道の横へずらすと曲がる半径も変わる',
    notes: ['横へのずれが0なら、右折も左折も半径0.5。速さ1で約0.785398秒です。', 'ずれを+0.25にすると、右折の半径は0.5−0.25=0.25。約0.392699秒で曲がれます。', '同じずれでも、左折の半径は0.5+0.25=0.75。約1.178097秒かけて大きく曲がります。'],
  },
};

function line(svg: SVGSVGElement, points: string, tone: Tone, width = 3) {
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('d', points);
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', palette[tone]);
  path.setAttribute('stroke-width', String(width));
  path.setAttribute('stroke-linecap', 'round');
  svg.append(path);
}

export default {
  title: '敵が通る境目と曲がり道',
  summary: '一秒に1進む敵の位置を追い、半径と円弧の長さから曲がる時間を比べます。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? props.kind as keyof typeof examples : 'boundaries';
    const example = examples[kind];
    return mountPlayer(el, ctx, {
      title: example.title,
      summary: example.notes.join(' '),
      steps: () => example.notes,
      render(stage, step, width) {
        const cell = Math.min((width - 24) / 4, 110);
        const height = kind === 'boundaries' ? cell * 2 + 150 : Math.min(width, 460) + 55;
        const svg = canvas(stage, width, height, example.notes[step]!);
        if (kind === 'boundaries') {
          const left = (width - cell * 4) / 2;
          const top = 65;
          for (let i = 0; i < 4; i++) {
            box(svg, left + i * cell + 2, top, cell - 4, cell, [i === 0 ? '出現' : i === 3 ? '目的地' : '通路'], i === 3 ? 'success' : 'neutral');
            label(svg, left + (i + 0.5) * cell, top + cell + 23, `X=${i}`, { align: 'middle', size: 12 });
          }
          const position = [0, 0.25, 0.5, 1.5, 3][step]!;
          const x = left + (position + 0.5) * cell;
          line(svg, `M ${left + cell / 2} ${top - 22} H ${left + cell * 3.5}`, 'reference', 2);
          box(svg, x - 10, top - 32, 20, 20, [], step === 4 ? 'success' : 'value');
          for (let i = 1; i < 4; i++) {
            line(svg, `M ${left + i * cell} ${top - 10} V ${top + cell}`, 'reference', 2);
          }
          label(svg, width / 2, 19, `${[0, 0.25, 0.5, 1.5, 3][step]}秒 → X=${position}`, { align: 'middle', bold: true });
          label(svg, width / 2, height - 60, '最初と最後は0.5マス', { align: 'middle', bold: true });
          label(svg, width / 2, height - 35, '途中は境目から境目まで1マス', { align: 'middle' });
          return;
        }

        const unit = Math.min((width - 70) / 1.7, 190);
        const sign = kind === 'offsets' && step === 2 ? -1 : 1;
        const centerX = width / 2 + sign * unit * 0.35;
        const centerY = 65 + unit * 0.9;
        const radius = kind === 'turns' ? 0.5 : [0.5, 0.25, 0.75][step]!;
        const angle = kind === 'turns' ? step * Math.PI / 4 : Math.PI / 2;
        const startX = centerX - sign * radius * unit;
        const endY = centerY - radius * unit;
        line(svg, `M ${centerX - sign * unit * 0.95} ${centerY} H ${centerX + sign * unit * 0.25}`, 'neutral', 1);
        line(svg, `M ${centerX} ${centerY + unit * 0.25} V ${centerY - unit}`, 'neutral', 1);
        for (const r of kind === 'offsets' ? [0.25, 0.5, 0.75] : [0.5]) {
          line(svg, `M ${centerX - sign * r * unit} ${centerY} A ${r * unit} ${r * unit} 0 0 ${sign === 1 ? 1 : 0} ${centerX} ${centerY - r * unit}`, r === radius ? 'reference' : 'neutral', r === radius ? 5 : 1);
        }
        const enemyX = centerX - sign * radius * unit * Math.cos(angle);
        const enemyY = centerY - radius * unit * Math.sin(angle);
        line(svg, `M ${centerX} ${centerY} L ${enemyX} ${enemyY}`, 'accent', 2);
        box(svg, enemyX - 8, enemyY - 8, 16, 16, [], 'value');
        label(svg, centerX, centerY + 25, '円の中心', { align: 'middle', size: 12 });
        label(svg, width / 2, 19, `半径 ${radius}　速さ 1`, { align: 'middle', bold: true });
        arrow(svg, startX, centerY + 35, startX, centerY + 13, 'value');
        arrow(svg, centerX - sign * 13, endY, centerX + sign * 15, endY, 'value');
        label(svg, width / 2, height - 76, kind === 'turns' ? `回転 ${step * 45}°` : ['ずれ 0', '右折・ずれ +0.25', '左折・ずれ +0.25'][step]!, { align: 'middle', bold: true });
        label(svg, width / 2, height - 50, `道の長さ = ${radius} × π ÷ 2`, { align: 'middle' });
        label(svg, width / 2, height - 25, kind === 'turns' ? ['経過時間 0秒(全体 ≈ 0.785398秒)', '経過時間 ≈ 0.392699秒', '経過時間 ≈ 0.785398秒'][step]! : `時間 ≈ ${[0.785398, 0.392699, 1.178097][step]}秒`, { align: 'middle' });
      },
    });
  },
} satisfies VizModule;
