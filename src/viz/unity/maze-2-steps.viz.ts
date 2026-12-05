import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { canvas, box, label, arrow } from '../_lib/svg';
import { palette } from '../_lib/palette';

const notes: Record<string, string[]> = {
  coordinates: ['幅4の盤面では、一行上がると番号に4を足します。', '番号6は列2・行1です。中央からの位置は X=1、Z=0 です。', 'X=2、Z=1へ境界を越えると列3・行2、番号11になります。'],
  growing: ['色の付いたマスから、まだ訪れていない隣を一つ選びます。', '東へ通路を開けると、元のEと隣のWを同時に記録します。', '次の通路を伸ばします。進めないマスを候補から外し、全マスをつなぎます。'],
  diagonal: ['三辺だけが開いていても、斜めの近道は開きません。', '最後の一辺を開けると、四つのマスの間が広場になります。', '南西から北東へ通れるため、中央の柱も取り除けます。'],
  scent: ['古い配列は 1、0、0。壁のある右端へは匂いが渡りません。', '左は (1−1×0.2)×0.5=0.4。中央は (0+1×0.2)×0.5=0.1 です。', '次回の配列に 0.4、0.1、0 を書きます。プレイヤーのマスだけ1に戻します。'],
  target: ['中央の役は、開いた通路の先の匂いを比べます。', '赤は最大の0.4へ。北東と北が同値なら、先に調べる北東を選びます。', '黄色は最小の0.2へ逃げます。最小が0なら、原文と同じくその場で待ちます。'],
};

export default {
  title: '迷路のマスを一段ずつ追う',
  summary: 'マスの番号、通路、匂いと移動先の対応を具体的な盤面で確かめます。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && props.kind in notes ? props.kind : 'coordinates';
    return mountPlayer(el, ctx, {
      title: ({ coordinates: '番号と座標', growing: '二つのマスをつなぐ', diagonal: '斜めが開く条件', scent: '匂いは壁を越えない', target: '追跡と逃走の選択' } as Record<string, string>)[kind]!,
      summary: notes[kind]!.join(' '), steps: () => notes[kind]!,
      render(stage, step, width) {
        const cell = Math.min((width - 22) / (kind === 'diagonal' ? 2 : kind === 'target' ? 3 : 4), 95);
        const cols = kind === 'diagonal' ? 2 : kind === 'target' ? 3 : kind === 'scent' ? 3 : 4;
        const rows = kind === 'diagonal' ? 2 : kind === 'scent' ? 1 : 3;
        const left = (width - cols * cell) / 2;
        const top = 35;
        const height = top + rows * cell + 70;
        const svg = canvas(stage, width, height, notes[kind]![step]!);
        const point = (x: number, y: number): [number, number] => [left + (x + 0.5) * cell, top + (rows - y - 0.5) * cell];
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
          const i = x + cols * y;
          const [cx, cy] = point(x, y);
          let lines = [String(i)];
          if (kind === 'coordinates') lines = [`${i}`, `(${x},${y})`];
          if (kind === 'scent') lines = [step === 0 ? ['1', '0', '0'][x]! : ['0.4', '0.1', '0'][x]!];
          if (kind === 'target') lines = x === 1 && y === 1 ? ['役'] : i === 8 || i === 7 ? ['0.4'] : i === 5 ? ['0.2'] : ['壁'];
          const active = kind === 'coordinates' ? i === (step === 2 ? 11 : 6)
            : kind === 'growing' ? i <= step : kind === 'diagonal' ? true
              : kind === 'scent' ? x < 2 : i === (step === 1 ? 8 : step === 2 ? 5 : 4);
          box(svg, cx - cell / 2 + 3, cy - cell / 2 + 3, cell - 6, cell - 6, lines, active ? 'value' : 'neutral');
        }
        if (kind === 'coordinates') {
          label(svg, width / 2, height - 39, step === 2 ? '(3,2) → 2×4+3 = 11' : '(2,1) → 1×4+2 = 6', { align: 'middle', bold: true });
          label(svg, width / 2, height - 16, step === 2 ? 'X=3、Z=2' : 'X=2×2+1−4=1', { align: 'middle' });
        }
        if (kind === 'growing' && step > 0) {
          for (let x = 0; x < step; x++) {
            const [a, y] = point(x, 0), [b] = point(x + 1, 0);
            arrow(svg, a + 12, y, b - 12, y, 'reference');
          }
          label(svg, width / 2, height - 30, '0のE ⇄ 1のW', { align: 'middle', bold: true });
        }
        if (kind === 'diagonal') {
          const [x0, y0] = point(0, 0), [x1, y1] = point(1, 1);
          const middleX = (x0 + x1) / 2, middleY = (y0 + y1) / 2;
          const passage = cell / 5;
          const open = document.createElementNS(svg.namespaceURI, 'path');
          open.setAttribute('d', [
            `M ${middleX - passage} ${y0} H ${middleX + passage}`,
            `M ${x0} ${middleY - passage} V ${middleY + passage}`,
            `M ${x1} ${middleY - passage} V ${middleY + passage}`,
            ...(step > 0 ? [`M ${middleX - passage} ${y1} H ${middleX + passage}`] : []),
          ].join(' '));
          open.setAttribute('stroke', palette.reference);
          open.setAttribute('stroke-width', '4');
          svg.append(open);
          if (step === 0) {
            const wall = document.createElementNS(svg.namespaceURI, 'path');
            wall.setAttribute('d', `M ${middleX} ${top} V ${middleY}`);
            wall.setAttribute('stroke', palette.warning);
            wall.setAttribute('stroke-width', '6');
            svg.append(wall);
            label(svg, middleX, top - 13, '壁', { align: 'middle', tone: 'warning', bold: true });
          }
          if (step === 2) arrow(svg, x0 + passage, y0 - passage, x1 - passage, y1 + passage, 'value');
          label(svg, width / 2, height - 30, step === 0 ? '通路3本・壁1枚' : '通路4本・中央に壁なし', { align: 'middle' });
        }
        if (kind === 'scent') {
          const [x0, y] = point(0, 0), [x1] = point(1, 0), [x2] = point(2, 0);
          arrow(svg, x0 + 14, y - cell / 2 - 13, x1 - 14, y - cell / 2 - 13, 'reference');
          label(svg, (x1 + x2) / 2, top - 14, '壁', { align: 'middle', tone: 'warning' });
          label(svg, width / 2, height - 35, step === 2 ? '書いた後に配列を交換' : '混ぜる → 半分にする', { align: 'middle' });
        }
        if (kind === 'target' && step > 0) {
          const [x, y] = point(1, 1), [tx, ty] = step === 1 ? point(2, 2) : point(2, 1);
          arrow(svg, x + 10, y - 10, tx - 10, ty + (step === 1 ? 10 : -10), 'reference');
        }
      },
    });
  },
} satisfies VizModule;
