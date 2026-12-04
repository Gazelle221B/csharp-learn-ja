import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const title = 'GC は参照をたどって回収する';
const summary = 'スタックの変数と static フィールドからオブジェクトをたどり、到達できないものを回収する概念モデルです。';
const notes = [
  'これは GC の到達可能性を示す概念モデルです。スタックの変数と static フィールドを出発点（ルート）にして、オブジェクトへの参照をたどります。',
  'スタックの変数から A に到達し、A のフィールドから B にも到達します。到達できた A と B に、生きている印を付けます。',
  'static フィールドからは C に到達します。D と E は互いを参照していますが、ルートから到達する道がありません。',
  'D と E は回収対象になります。参照の本数や、互いに参照していることだけでは、生き残る条件を満たしません。',
  'A を指していた変数が null になったとします。A と B はまだ存在していますが、次の GC ではルートから到達できなくなります。',
  '次の GC で A と B も回収対象になります。static からたどれる C は、その参照が残っている間は生き残ります。',
  '新しく作られた通常の小さなオブジェクトは世代 0 から始まり、GC を生き残ると世代 1、世代 2 へ進みます。若い世代を頻繁に調べることで、回収の負担を抑えます。',
  'この図は全体を調べる場合を簡略化しています。実際の GC には世代ごとの回収や移動・圧縮があり、回収時刻はプログラムから確約できません。',
];

export default {
  title, summary,
  mount(el, ctx) {
    return mountPlayer(el, ctx, {
      title, summary, steps: () => notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 494, summary);
        const gap = 16;
        const card = (width - 32 - gap) / 2;
        const left = 16;
        const right = left + card + gap;
        box(svg, left, 16, card, 66, ['スタック', step >= 4 ? '変数 = null' : '変数（ルート）'], 'stack');
        box(svg, right, 16, card, 66, ['static', 'フィールド', '（ルート）'], 'stack');
        const aAlive = step < 4;
        if (aAlive) arrow(svg, left + card / 2, 82, left + card / 2, 122, 'reference');
        arrow(svg, right + card / 2, 82, right + card / 2, 122, 'reference');
        box(svg, left, 130, card, 66, ['A', step >= 5 ? '回収対象' : step >= 1 && aAlive ? '到達可能 ✓' : 'オブジェクト'], step >= 5 ? 'warning' : step >= 1 && aAlive ? 'success' : 'heap');
        box(svg, right, 130, card, 66, ['C', step >= 2 ? '到達可能 ✓' : 'オブジェクト'], step >= 2 ? 'success' : 'heap');
        if (step < 5) arrow(svg, left + card / 2, 196, left + card / 2, 226, 'reference');
        box(svg, left, 234, card, 66, ['B', step >= 5 ? '回収対象' : step >= 1 && aAlive ? '到達可能 ✓' : 'オブジェクト'], step >= 5 ? 'warning' : step >= 1 && aAlive ? 'success' : 'heap');
        box(svg, right, 234, card, 66, ['D ⇄ E', step >= 3 ? '回収対象' : 'ルートへの道なし'], step >= 3 ? 'warning' : 'heap');
        label(svg, width / 2, 330, '矢印 = オブジェクトへの参照', { align: 'middle', size: 13 });
        box(svg, 16, 352, width - 32, 112, step >= 6 ? ['世代 0 → 世代 1 → 世代 2', 'GC を生き残ると昇格する', '不要なメモリを再利用する'] : ['印を付ける → 到達できず回収', 'ルートからの道を調べる', '参照の本数だけでは決まらない'], step >= 6 ? 'accent' : 'neutral');
      },
    });
  },
} satisfies VizModule;
