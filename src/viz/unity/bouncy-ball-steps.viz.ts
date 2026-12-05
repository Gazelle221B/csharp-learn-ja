import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { canvas, box, label, arrow } from '../_lib/svg';
import { palette, type Tone } from '../_lib/palette';

const examples = {
  wrap: ['横の範囲を−5から5とします。X=5.2は右端を0.2越えています。', '幅10を引いて−4.8へ戻します。端で反射せず、同じ速さと向きで進みます。', '4.8から−4.8への差−9.6にも幅10を足します。近い差は0.4です。'],
  bounce: ['半径0.5の球をX=0と0.8に置きます。中心間0.8、半径和1なので0.2重なります。', '強さ100と時間0.01を掛けます。同じ重さ0.25なので、左へ−0.2、右へ+0.2を速度に足します。', '位置をその場で飛ばしません。次の移動で二つの球が離れていきます。'],
  hit: ['原文の命中判定では、小球の半径0.5と弾の半径0.15を足した0.65と、距離の二乗を比べます。', '距離0.8なら0.8×0.8=0.64。0.65未満なので命中し、弾と球が消えて1点です。', '距離0.81なら0.6561。0.65以上なので外れます。球同士の反発とは境界の式が異なります。'],
  split: ['大球の右側X=1に弾が当たります。元の球の中心は(0,0)、重さは1です。', '当たった方向を横へ90度回します。元の半径1×0.6で、上下へ0.6ずらします。', '中球二個の半径は約0.7071、重さは各0.5。両方の速度Xへ−2を加え、元の色も引き継ぎます。'],
  prediction: ['物理計算は0.01秒刻みです。0.025秒が来たら2回進め、0.005秒が余ります。', '球は位置1、速度2なら表示だけ1+2×0.005=1.01へ先を見積もります。', 'プレイヤーは前の位置0と現在位置0.2を、0.005÷0.01=0.5で混ぜ、0.1に表示します。'],
  aim: ['プレイヤーが上へ進むと、火口は下へ向きます。移動してきた後ろへ自動で撃ちます。', '向きを固定すると、右へ逃げても火口を下へ保ちます。押している間だけ向きを更新しません。', '0.1秒ごとに1発です。弾は秒速12、寿命1秒、角度のばらつきは左右5度です。'],
  spawn: ['新しい大球の半径は1です。プレイヤーから避ける半径2と合わせて3を取ります。', '中心の距離3なら二乗9。9以下を除くので、この場所では出現しません。', '距離3.001なら二乗9.006001。既存の球にも重ならなければ、半径0から育ち始めます。'],
};

export default {
  title: '球の座標と判定を追う',
  summary: '折り返し、柔らかい反発、命中、分裂と表示を実際の数で追います。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && props.kind in examples ? props.kind as keyof typeof examples : 'wrap';
    return mountPlayer(el, ctx, {
      title: ({ wrap: '端の向こうも隣になる', bounce: '0.2の重なりを押し戻す', hit: '命中範囲を原文の式で調べる', split: '一つの大球を二つへ分ける', prediction: '余り時間は表示へ渡す', aim: '逃げる向きと撃つ向き', spawn: '出現前に空きを確かめる' })[kind],
      summary: examples[kind].join(' '),
      steps: () => examples[kind],
      render(stage, step, width) {
        const svg = canvas(stage, width, 355, examples[kind][step]!);
        const middle = width / 2;
        const ball = (x: number, y: number, radius: number, title: string, tone: Tone = 'value') => {
          const circle = document.createElementNS(svg.namespaceURI, 'circle');
          circle.setAttribute('cx', String(x));
          circle.setAttribute('cy', String(y));
          circle.setAttribute('r', String(radius));
          circle.setAttribute('fill', `color-mix(in srgb, ${palette[tone]} 12%, var(--viz-surface, #fff))`);
          circle.setAttribute('stroke', palette[tone]);
          circle.setAttribute('stroke-width', '2');
          svg.append(circle);
          label(svg, x, y, title, { align: 'middle', bold: true });
        };
        if (kind === 'wrap') {
          const left = 32, right = width - 32;
          arrow(svg, left, 105, right, 105, 'neutral');
          label(svg, left, 132, '−5', { align: 'middle' });
          label(svg, right, 132, '5', { align: 'middle' });
          ball(step === 0 ? right : left + 8, 80, 17, step === 0 ? '5.2' : '−4.8');
          box(svg, 18, 175, width - 36, 58, [step === 0 ? '5.2は右端を0.2越える' : '5.2 − 10 = −4.8'], 'value');
          if (step === 2) {
            arrow(svg, width - 48, 272, 48, 272, 'warning');
            label(svg, middle, 249, 'そのままの差 −9.6', { align: 'middle' });
            label(svg, middle, 313, '近い差 −9.6 + 10 = 0.4', { align: 'middle', bold: true });
          }
        } else if (kind === 'bounce') {
          const radius = Math.min(width * 0.19, 57);
          ball(middle - radius * 0.8, 110, radius, '0');
          ball(middle + radius * 0.8, 110, radius, '0.8', 'reference');
          label(svg, middle, 200, '半径和1 − 中心間0.8 = 0.2', { align: 'middle', bold: true });
          if (step > 0) {
            arrow(svg, middle - 20, 258, 30, 258, 'value');
            arrow(svg, middle + 20, 258, width - 30, 258, 'reference');
            label(svg, width * 0.25, 292, '速度 −0.2', { align: 'middle' });
            label(svg, width * 0.75, 292, '速度 +0.2', { align: 'middle' });
          }
          label(svg, middle, 330, '重さは両方0.25、時間0.01秒', { align: 'middle' });
        } else if (kind === 'hit') {
          ball(width * 0.34, 108, 45, '小球');
          ball(width * 0.7, 108, 14, '弾', 'reference');
          const distance = step === 2 ? '0.81' : '0.8';
          label(svg, middle, 183, `距離 ${distance}、半径和 0.65`, { align: 'middle' });
          box(svg, 18, 222, width - 36, 66,
            step === 2 ? ['0.6561 ≥ 0.65', '外れる・0点'] : ['0.64 < 0.65', '命中・1点'], step === 2 ? 'warning' : 'success');
          label(svg, middle, 326, '図の大きさは判定半径の目安', { align: 'middle' });
        } else if (kind === 'split') {
          if (step === 0) {
            ball(middle, 145, 65, '大球 1');
            ball(middle + 88, 145, 13, '弾', 'reference');
          } else {
            ball(middle, 100, 46, '中球 0.5');
            ball(middle, 179, 46, '中球 0.5');
            label(svg, 30, 100, '+0.6');
            label(svg, 30, 179, '−0.6');
            if (step === 2) {
              arrow(svg, middle - 20, 275, 30, 275, 'reference');
              label(svg, middle, 309, '速度X = 0 − 2 / 1 = −2', { align: 'middle' });
            }
          }
          label(svg, middle, 245, '表示する数値は球の重さ', { align: 'middle' });
        } else if (kind === 'prediction') {
          const values = step === 0 ? ['0.025秒が来る', '物理0.01秒を2回', '余り0.005秒']
            : step === 1 ? ['球の現在位置1', '速度2 × 余り0.005', '表示位置1.01']
              : ['前の位置0 / 現在0.2', '混ぜる割合0.5', '表示位置0.1'];
          values.forEach((value, i) => {
            box(svg, 18, 26 + i * 105, width - 36, 68, [value], i === 2 ? 'success' : 'value');
            if (i < 2) arrow(svg, middle, 96 + i * 105, middle, 127 + i * 105, 'reference');
          });
        } else if (kind === 'aim') {
          ball(middle, 138, 28, '自分');
          arrow(svg, middle, 104, step === 0 ? middle : width - 35, step === 0 ? 35 : 104, 'value');
          label(svg, middle, 18, step === 0 ? '上へ移動' : '右へ逃げる・向き固定', { align: 'middle' });
          arrow(svg, middle, 174, middle, 249, 'reference');
          label(svg, middle, 278, '下へ自動で発射', { align: 'middle', bold: true });
          label(svg, middle, 324, step === 2 ? '0.1秒 / 秒速12 / 寿命1秒' : '後ろへ撃つので敵から離れる', { align: 'middle' });
        } else {
          ball(width * 0.27, 115, 26, '自分');
          ball(width * 0.72, 115, 46, '新球', 'reference');
          label(svg, middle, 190, '避ける2 + 新球1 = 3', { align: 'middle' });
          box(svg, 18, 235, width - 36, 70,
            step === 2 ? ['3.001² = 9.006001', '9を超える → 空き確認へ'] : ['3² = 9', '9以下 → 次の刻みで再試行'], step === 2 ? 'success' : 'warning');
        }
      },
    });
  },
} satisfies VizModule;
