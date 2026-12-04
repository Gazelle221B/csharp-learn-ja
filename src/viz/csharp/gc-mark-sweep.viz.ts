import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const title = 'GC は参照をたどって回収する';
const summary = '変数などから参照の矢印をたどり、使えるオブジェクトを探します。たどれないもののメモリを GC が回収する流れを、簡略化して示します。';
const notes = [
  'GC は、今使える変数などを出発点（ルート）にして参照をたどります。たどり着けることを「到達可能」と呼びます。この図の出発点は、メソッド内の変数と static フィールドです。',
  'スタックの変数から A に到達し、A のフィールドから B にも到達します。到達できた A と B に、生きている印を付けます。',
  'static フィールドからは C に到達します。D と E は互いを参照していますが、ルートから到達する道がありません。',
  'D と E は回収対象になります。参照の本数や、互いに参照していることだけでは、生き残る条件を満たしません。',
  'A を指していた変数が null になったとします。この時点で、ルートから A と B への道がなくなります。',
  '次の GC で A と B も回収対象になります。static からたどれる C は、その参照が残っている間は生き残ります。',
  'GC は、回収を生き残った回数などでオブジェクトを「世代」に分けます。通常の小さなオブジェクトは世代 0 から始まります。回収を生き残ると世代 1、世代 2 へ進みます。新しいものを中心に調べ、毎回すべてを調べる負担を減らします。',
  'この図は全体を調べる場合を簡略化しています。実際は一部の世代だけを調べたり、オブジェクトを移して空き領域をまとめたりします。空き領域をまとめる処理を「圧縮」と呼びます。個々のオブジェクトがいつ回収されるかは決まっていません。',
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
        box(svg, left, 16, card, 66, ['メソッド内の変数', step >= 4 ? '変数 = null' : '変数（ルート）'], 'stack');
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
        box(svg, 16, 352, width - 32, 112, step >= 6 ? ['世代 0 → 世代 1 → 世代 2', '回収を生き残ると次の世代へ', '不要なメモリを再利用する'] : ['印を付ける → 到達できず回収', 'ルートからの道を調べる', '参照の本数だけでは決まらない'], step >= 6 ? 'accent' : 'neutral');
      },
    });
  },
} satisfies VizModule;
