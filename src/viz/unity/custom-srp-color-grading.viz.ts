import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const lessons = {
  exposure: {
    title: '露出の一段で明るさを二倍にする',
    notes: [
      '入力のRGBは0.2、0.4、0.8です。Post Exposureが0なら倍率は1で、そのまま通ります。',
      'Post Exposureを＋1にすると倍率は2です。RGBは0.4、0.8、1.6になります。1を超える値も、この後の色の計算へ渡します。',
      'Post Exposureが−1なら倍率は0.5です。RGBは0.1、0.2、0.4となります。色の比をそろえて明るさを変えます。',
    ],
  },
  mixer: {
    title: '出力する赤の材料を混ぜ直す',
    notes: [
      '入力は赤0.2、緑0.4、青0.8です。赤の設定(1,0,0)なら、出力の赤は0.2です。',
      '赤の設定を(1,0.5,0)へ変えます。赤を全部、緑を半分、青を0だけ使います。',
      '出力の赤は0.2×1＋0.4×0.5＋0.8×0で0.4です。緑と青の設定を変えなければ、全体は(0.4,0.4,0.8)になります。',
    ],
  },
  regions: {
    title: '明るさで三つの色の配分を選ぶ',
    notes: [
      '暗部の範囲を0〜0.3、明部の範囲を0.55〜1とします。明るさ0なら、暗部の色だけが効きます。',
      '明るさ0.4は二つの範囲の間です。暗部も明部も0で、中間の色の割合が1になります。',
      '明るさ1なら明部の割合が1です。境目の中ではSmoothStepで配分が滑らかに移り変わります。',
    ],
  },
  lut: {
    title: '赤・緑・青を三方向に並べた色の表',
    notes: [
      '色の表は赤・緑・青の三方向を持ちます。各方向32段なら、記入する色は32×32×32で32768個です。',
      'Compute Shaderの一組は4×4×4個を計算します。各方向へ8組ずつ実行すると、32段すべてに結果が入ります。',
      '画面の色に対応する場所を表から読みます。段の間にある色は周囲の八つの記入値を混ぜて求めます。',
    ],
  },
};

export default {
  title: '明るさと色の変換を数で追う',
  summary: '露出の倍率、RGBの混ぜ直し、三つの明るさの配分、3Dの色の表を段階ごとに追います。',
  mount(el, ctx, props = {}) {
    const kind = String(props.kind ?? 'exposure');
    const lesson = lessons[kind as keyof typeof lessons] ?? lessons.exposure;
    return mountPlayer(el, ctx, {
      title: lesson.title,
      summary: lesson.notes.join(' '),
      steps: () => lesson.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 350, lesson.notes[step]!);
        if (kind === 'lut') {
          const cell = Math.min(26, (width - 64) / 8);
          const side = cell * 4;
          const drawSlice = (x: number, y: number, selection: 'all' | 'center' | 'none') => {
            box(svg, x - 3, y - 3, side + 6, side + 6, [], 'neutral');
            for (let row = 0; row < 4; row++) {
              for (let column = 0; column < 4; column++) {
                const selected = selection === 'all' || (selection === 'center'
                  && row >= 1 && row <= 2 && column >= 1 && column <= 2);
                box(svg, x + cell * column + 2, y + cell * row + 2, cell - 4, cell - 4,
                  [], selected ? 'accent' : 'neutral');
              }
            }
          };
          if (step === 2) {
            const left = (width - side * 2 - 32) / 2;
            const right = left + side + 32;
            drawSlice(left, 66, 'center');
            drawSlice(right, 66, 'center');
            label(svg, left + side / 2, 66 + side + 23, '手前の段', { align: 'middle' });
            label(svg, right + side / 2, 66 + side + 23, '奥の段', { align: 'middle' });
            label(svg, width / 2, 226, '青の隣り合う段から4点ずつ読む', { align: 'middle', size: 13 });
          } else {
            const x = (width - side - 24) / 2;
            const y = 76;
            for (let layer = 2; layer >= 0; layer--) {
              drawSlice(x + layer * 20, y - layer * 16, step === 1 ? 'all' : 'none');
            }
            arrow(svg, x, y + side + 14, x + side, y + side + 14, 'reference');
            arrow(svg, x - 14, y + side, x - 14, y, 'reference');
            arrow(svg, x + side + 10, y - 16, x + side + 41, y - 42, 'reference');
            label(svg, width / 2, 226, '赤 → / 緑 ↑ / 青 ↗', { align: 'middle', size: 13 });
          }
          box(svg, 10, 256, width - 20, 75, step === 1
            ? ['4×4×4個を一組で計算', '8×8×8組 → 32×32×32個']
            : step === 2 ? ['近くの八点を混ぜる', '入力に近い点ほど多く使う']
              : ['各方向32段の色の表', '32³ = 32768個の結果を保存'], 'value');
          return;
        }
        if (kind === 'regions') {
          const labels = ['暗部', '中間', '明部'];
          const span = (width - 32) / 3;
          labels.forEach((name, i) => {
            box(svg, 10 + i * (span + 6), 52, span, 64, [name, i === step ? '割合 1' : '割合 0'], i === step ? 'accent' : 'neutral');
          });
          box(svg, 10, 163, width - 20, 60, [['明るさ 0', '暗部の色だけを掛ける'], ['明るさ 0.4', '中間の色だけを掛ける'], ['明るさ 1', '明部の色だけを掛ける']][step]!, 'value');
          box(svg, 10, 270, width - 20, 60, ['暗部 0〜0.3 / 明部 0.55〜1', '中間の割合 = 1 − 暗部 − 明部'], 'success');
          return;
        }
        const input = [0.2, 0.4, 0.8];
        const multiplier = [1, 2, 0.5][step]!;
        const output = kind === 'mixer' ? [step === 0 ? 0.2 : 0.4, 0.4, 0.8]
          : input.map(value => value * multiplier);
        const span = (width - 32) / 3;
        input.forEach((value, i) => {
          const x = 10 + i * (span + 6);
          box(svg, x, 30, span, 58, [['赤', '緑', '青'][i]!, String(value)], 'value');
          arrow(svg, x + span / 2, 97, x + span / 2, 129, 'reference');
          box(svg, x, 139, span, 58, [String(output[i])], i === 0 || kind === 'exposure' ? 'accent' : 'neutral');
        });
        box(svg, 10, 246, width - 20, 75, kind === 'mixer'
          ? step === 0 ? ['赤の設定 (1,0,0)', '入力の赤だけを使う']
            : ['赤の設定 (1,0.5,0)', '0.2＋0.4×0.5 = 0.4']
          : [`Post Exposure ${[0, '+1', '−1'][step]}`, `RGBをすべて${multiplier}倍する`], 'success');
      },
    });
  },
} satisfies VizModule;
