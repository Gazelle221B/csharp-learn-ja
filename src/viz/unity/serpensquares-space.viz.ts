import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { canvas, box, label, arrow } from '../_lib/svg';
import { palette } from '../_lib/palette';

const notes: Record<string, string[]> = {
  anchors: ['一枚の入口は8個。左上から時計回りに0〜7と番号を振ります。', '入口0と3を橋でつなぐと、0から入った人は3へ出ます。', 'ほかの入口も二つずつ組にします。入口の使い残しも重複もありません。'],
  rotation: ['回す前の橋は0と3を結びます。入口の位置は動きません。', '右へ一回なら組の番号を一つ足します。橋は1と4を結びます。', '左へ一回で0と3へ戻ります。八回右へ回しても同じ形に戻ります。'],
  adjacent: ['上のマスの入口3は、右下寄りの出口です。', '東隣へ一マス進みます。行は1のまま、列は1から2へ変わります。', '出口3の相手は東隣の入口6。9−3=6で同じ高さへつながります。'],
  collision: ['入口0から橋0→3を渡ると、道に一本を加えます。得点は1です。', 'この橋には使用済みの印が付きます。色が最初に渡った人の色になります。', '次の人が入口3から入ると、同じ橋に当たって止まります。得点は0のままです。'],
  walkers: ['長さ3の線を、秒速3で進みます。最初の0.1秒で歩行役が一つ生まれます。', '原文の初期値0.1に移動量0.3を足します。最初のXは0.4です。', '次の0.1秒後はXが0.7。橋の高さ0.3に0.075を足してYは0.375です。'],
};
const titles: Record<string, string> = {
  anchors: '八つの入口と四本の橋', rotation: '回転は入口一個ぶん',
  adjacent: '出口3から隣の入口6へ', collision: '渡れた橋だけを数える', walkers: '小さな歩行役の位置を追う',
};
const offsets = [[-1, 3], [1, 3], [3, 1], [3, -1], [1, -3], [-1, -3], [-3, -1], [-3, 1]];
const pairs = [[0, 3], [1, 5], [2, 7], [4, 6]];

export default {
  title: 'Serpensquares の道を追う',
  summary: '入口番号、回転、隣への移動、使用済みの橋、歩行役の数値を段階ごとに確かめます。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && props.kind in notes ? props.kind : 'anchors';
    return mountPlayer(el, ctx, {
      title: titles[kind]!, summary: notes[kind]!.join(' '), steps: () => notes[kind]!,
      render(stage, step, width) {
        const height = kind === 'adjacent' ? 470 : 365;
        const svg = canvas(stage, width, height, notes[kind]![step]!);
        const tile = (cx: number, cy: number, size: number, rotation: number, active: boolean) => {
          box(svg, cx - size / 2, cy - size / 2, size, size, [], 'neutral');
          const point = (index: number): [number, number] => {
            const p = offsets[index]!;
            return [cx + p[0]! * size / 7, cy - p[1]! * size / 7];
          };
          const count = kind === 'anchors' && step < 2 ? 1 : 4;
          for (let i = 0; i < count; i++) {
            const pair = pairs[i]!;
            const [ax, ay] = point((pair[0]! + rotation) % 8);
            const [bx, by] = point((pair[1]! + rotation) % 8);
            const bridge = document.createElementNS(svg.namespaceURI, 'line');
            bridge.setAttribute('x1', String(ax)); bridge.setAttribute('y1', String(ay));
            bridge.setAttribute('x2', String(bx)); bridge.setAttribute('y2', String(by));
            bridge.setAttribute('stroke', i === 0 ? palette.value : palette.neutral);
            bridge.setAttribute('stroke-width', i === 0 ? '7' : '3');
            svg.append(bridge);
          }
          for (let anchor = 0; anchor < 8; anchor++) {
            const [x, y] = point(anchor);
            box(svg, x - 13, y - 13, 26, 26, [String(anchor)], active && anchor === 0 ? 'value' : 'neutral');
          }
        };
        if (kind === 'adjacent') {
          const size = Math.min(width - 65, 160);
          tile(width / 2, 110, size, 0, false);
          tile(width / 2, 340, size, 0, false);
          label(svg, width / 2, 17, '行1・列1', { align: 'middle', bold: true });
          label(svg, width / 2, 234, '行1・列2（東隣）', { align: 'middle', bold: true });
          if (step > 0) arrow(svg, width / 2 + size / 2 + 11, 110, width / 2 + size / 2 + 11, 335, 'reference');
          label(svg, width / 2, 455, step === 2 ? '出口3 → 入口6（9−3）' : '東隣を下段に分けて表示', { align: 'middle' });
        } else if (kind === 'walkers') {
          const left = 30, right = width - 30, y = 122;
          arrow(svg, left, y, right, y, 'reference');
          for (let i = 0; i <= 3; i++) label(svg, left + (right - left) * i / 3, y + 32, String(i), { align: 'middle' });
          const x = step === 0 ? 0 : step === 1 ? 0.4 : 0.7;
          box(svg, left + (right - left) * x / 3 - 13, y - 13, 26, 26, [], 'value');
          label(svg, width / 2, 60, '橋の長さ 3・秒速 3', { align: 'middle', bold: true });
          box(svg, 20, 215, width - 40, 75, [`X = ${x}`, 'Y = 0.3 + 0.075 = 0.375'], 'value');
        } else {
          const size = Math.min(width - 60, 230);
          tile(width / 2, 155, size, kind === 'rotation' && step === 1 ? 1 : 0, step === 0);
          const text = kind === 'rotation' ? step === 1 ? '0→1、3→4' : '0と3を結ぶ'
            : kind === 'collision' ? step === 0 ? '最初の人の得点 1' : step === 1 ? '使用済みの印を付ける' : '次の人の得点 0'
              : step === 2 ? '0—3、1—5、2—7、4—6' : '入口0 → 橋 → 出口3';
          label(svg, width / 2, 322, text, { align: 'middle', bold: true });
        }
      },
    });
  },
} satisfies VizModule;
