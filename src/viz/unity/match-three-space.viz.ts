import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { canvas, label, arrow } from '../_lib/svg';
import { palette } from '../_lib/palette';

const notes = {
  initial: ['左から右、下から上へ埋めます。今は中央の空欄を決めます。', '左にAが二つ続くので、Aを候補から外します。下にBが二つ続くのでBも外します。', '残るC〜Gの五種類を同じ確率で選びます。開始直後の三連を防げます。'],
  exchange: ['下の行はA・B・A、その上の中央がAです。中央のAを下へ動かします。', '中央だけを交換すると下の行がA・A・Aになります。交換は成功です。', '交換に0.25秒かけてから三つを消します。表示の途中で次の操作を受けません。'],
  cross: ['横にAが三つ、縦にAが三つ交差しています。中央は共通の一マスです。', '横を先に記録します。長さ3×倍率1で3点です。', '縦は長さ3×倍率2で6点です。消す場所は五つ、合計は9点になります。'],
  drop: ['一列を下から調べます。最下段だけ空なので、穴の数は1です。', 'B・E・Cはそれぞれ一段下がります。Bの記録は落下元1・落下先0です。', '最上段へ新しい一枚を置きます。盤面外の4から来て、表示ではさらに2上から降ります。'],
  search: ['A・B・Aの上にAがあります。各マスから右と上の交換を順に試します。', '下の中央Bとその上のAを仮に交換します。下の行に三連を見つけます。', '仮の交換を戻して、この手を保存します。探すだけでは得点も表示も変わりません。'],
  depth: ['交換前はX=0とX=1、奥行きZ=0です。経過0秒から始めます。', '0.125秒後は進み具合0.5です。両方のXが0.5、Zは−0.5と+0.5になります。', '0.25秒後はXが入れ替わり、Z=0へ戻ります。失敗ならさらに0.25秒で元へ戻ります。'],
};

function cell(svg: SVGSVGElement, x: number, y: number, text: string, active = false) {
  const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  rect.setAttribute('x', String(x)); rect.setAttribute('y', String(y));
  rect.setAttribute('width', '43'); rect.setAttribute('height', '43');
  rect.setAttribute('rx', '7'); rect.setAttribute('fill', active ? palette.value : palette.reference);
  rect.setAttribute('fill-opacity', active ? '.3' : '.1');
  rect.setAttribute('stroke', active ? palette.value : palette.neutral); svg.append(rect);
  label(svg, x + 21.5, y + 22, text, { size: 19, align: 'middle', bold: active });
}

export default {
  title: 'Match 3の盤面を一手ずつ追う',
  summary: '三連の予防、交換、交差の得点、落下、合法手の探索、交換の奥行きを具体的な数で確かめます。',
  mount(el, ctx, props) {
    const kind = typeof props?.kind === 'string' && Object.hasOwn(notes, props.kind)
      ? props.kind as keyof typeof notes : 'exchange';
    const titles = { initial: '三連になる色を候補から外す', exchange: '中央の交換で三つをそろえる',
      cross: '五マスを消して九点を得る', drop: '下にある穴の数だけ落とす',
      search: '試しに交換してから元へ戻す', depth: '真横と奥行きを同時に変える' };
    return mountPlayer(el, ctx, {
      title: titles[kind], summary: notes[kind].join(' '), steps: () => notes[kind],
      render(stage, step, width) {
        const svg = canvas(stage, width, width, notes[kind][step]!);
        svg.setAttribute('viewBox', '0 0 300 300');
        if (kind === 'depth') {
          arrow(svg, 35, 170, 270, 170, 'neutral');
          arrow(svg, 150, 250, 150, 55, 'neutral');
          label(svg, 268, 192, 'X', { size: 17 });
          label(svg, 160, 55, 'Z', { size: 17 });
          const a = step === 0 ? [60, 150] : step === 1 ? [128, 223] : [200, 150];
          const b = step === 0 ? [200, 150] : step === 1 ? [128, 77] : [60, 150];
          cell(svg, a[0]!, a[1]!, 'A', true); cell(svg, b[0]!, b[1]!, 'B');
          label(svg, 150, 25, ['0秒 / Z=0', '0.125秒 / Z=±0.5', '0.25秒 / Z=0'][step]!, { size: 17, align: 'middle' });
          label(svg, 150, 282, step === 1 ? 'X=0.5で重なりを避ける' : 'X=0 と X=1', { size: 16, align: 'middle' });
          return;
        }
        if (kind === 'drop') {
          const values = step === 0 ? ['空', 'B', 'E', 'C'] : step === 1 ? ['B', 'E', 'C', '空'] : ['B', 'E', 'C', '新'];
          for (let y = 0; y < 4; y++) {
            cell(svg, 108, 221 - y * 50, values[y]!, step > 0);
            label(svg, 78, 243 - y * 50, String(y), { size: 17, align: 'middle' });
          }
          if (step === 0) arrow(svg, 180, 94, 180, 236, 'value');
          if (step === 1) { arrow(svg, 183, 191, 183, 242, 'value'); label(svg, 211, 215, '1→0', { size: 17 }); }
          if (step === 2) { cell(svg, 108, 8, '新', true); arrow(svg, 183, 27, 183, 91, 'value'); }
          label(svg, 150, 286, step === 2 ? '4＋2 → 3 / 3÷8=0.375秒' : '穴の数 = 1', { size: 16, align: 'middle' });
          return;
        }
        if (kind === 'cross') {
          for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
            const horizontal = y === 2 && x >= 1 && x <= 3;
            const vertical = x === 2 && y >= 1 && y <= 3;
            const matched = horizontal || vertical;
            cell(svg, 26 + x * 50, 224 - y * 48, matched ? 'A' : String.fromCharCode(65 + (x + 2 * y) % 7),
              step === 1 ? horizontal : step === 2 && matched);
          }
          label(svg, 150, 18, ['横3＋縦3、中央は共通', '横 3×1 = 3点', '縦 3×2 = 6点 / 計9点'][step]!, { size: 16, align: 'middle' });
          label(svg, 150, 286, step === 2 ? '消す座標は五つだけ' : '左下が座標 (0, 0)', { size: 16, align: 'middle' });
          return;
        }
        const board = kind === 'initial' ? [['A', 'A', '?'], ['C', 'D', 'B'], ['E', 'F', 'B']]
          : [['A', 'B', 'A'], ['C', 'A', 'D'], ['E', 'F', 'G']];
        if (kind === 'initial') {
          for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) {
            const text = y === 2 && x === 2 && step === 2 ? 'C…' : board[2 - y]![x]!;
            cell(svg, 77 + x * 50, 172 - y * 50, text, x === 2 && y === 2);
          }
          label(svg, 150, 30, '今決めるマスは右上', { size: 17, align: 'middle' });
          label(svg, 150, 250, step === 0 ? '左A・A / 下B・B' : step === 1 ? 'AとBを外す' : '残り五色から選ぶ', { size: 17, align: 'middle' });
          return;
        }
        const swapped = kind === 'exchange' ? step >= 1 : step === 1;
        if (swapped) { board[0]![1] = 'A'; board[1]![1] = 'B'; }
        for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++)
          cell(svg, 77 + x * 50, 174 - y * 50, kind === 'exchange' && step === 2 && y === 0 ? '空' : board[y]![x]!, swapped && y === 0);
        if (step < 2) arrow(svg, 149, 125, 149, 171, 'value');
        label(svg, 150, 30, kind === 'search' && step === 2 ? '盤面を戻し、手だけ保存' : '上の中央Aを下へ', { size: 17, align: 'middle' });
        label(svg, 150, 253, kind === 'exchange' && step === 2 ? '3点 / 穴三つ / 補充待ち' : '座標 (1, 1) → (1, 0)', { size: 16, align: 'middle' });
      },
    });
  },
} satisfies VizModule;
