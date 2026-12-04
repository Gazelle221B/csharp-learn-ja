import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const title = '値型・参照型のコピーと ref';
const summary = 'struct の値、class の参照、ref で渡す変数の違いを、代入とメソッド呼び出しで追います。';
const notes = [
  'Point を struct、Counter を class とします。図ではメソッド内の変数を置く領域をスタック、class の実体を置く領域をヒープと呼びます。配置は説明用に簡略化しています。値型も、フィールドや配列の中ではヒープに置かれる場合があります。',
  'struct の b = a は、a の値を b にコピーします。b.X = 9 としても、独立した a.X は 1 のままです。',
  'class の d = c は参照をコピーします。c と d は同じ Counter を指すので、d.X = 9 は c からも見えます。',
  'Change(a) では、a の値をパラメーター p にコピーします。この渡し方を値渡しと呼びます。メソッド内で p.X = 20 としても、呼び出し元の a.X は 1 のままです。',
  'Change(c) では、同じ Counter を指す参照がパラメーター q にコピーされます。q.X = 20 とすると、c から読む X も 20 になります。q = new Counter() としても、c が指す Counter は変わりません。',
  'Change(ref a) では、パラメーター p から呼び出し元の変数 a を直接読み書きできます。p.X = 30 とすると、元の a.X が 30 になります。',
  'Replace(ref c) でパラメーター q に新しい Counter を代入すると、c が指す先も変わります。d は以前と同じ Counter を指し続けます。',
];

export default {
  title, summary,
  mount(el, ctx) {
    return mountPlayer(el, ctx, { title, summary, steps: () => notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 465, summary);
        label(svg, 12, 25, 'スタックのローカル変数（概念）', { bold: true });
        const half = (width - 36) / 2;
        box(svg, 12, 42, half, 70, ['struct a', `X = ${step >= 5 ? 30 : 1}`], 'value');
        box(svg, 24 + half, 42, half, 70, ['struct b', step >= 1 ? 'X = 9' : '未作成'], 'value');
        box(svg, 12, 138, half, 70, ['class c', step >= 6 ? '→ 実体 B' : '→ 実体 A'], 'reference');
        box(svg, 24 + half, 138, half, 70, ['class d', step >= 2 ? '→ 実体 A' : '未作成'], 'reference');
        const param = step === 3 ? ['引数 p（コピー）', 'p.X = 20 / a.X = 1'] : step === 4 ? ['引数 q（参照のコピー）', 'q.X = 20'] : step === 5 ? ['引数 p（ref a）', 'p.X = 30 / a.X = 30'] : step === 6 ? ['引数 q（ref c）', 'q = new Counter()'] : ['メソッドの引数', '次へ進めて値渡しと ref を比較'];
        box(svg, 24 + half, 270, half, 66, ['実体 A（ヒープ）', `X = ${step >= 4 ? 20 : step >= 2 ? 9 : 1}`], 'heap');
        if (step >= 6) box(svg, 12, 270, half, 66, ['実体 B（ヒープ）', 'X = 0'], 'heap');
        arrow(svg, 12 + half / 2, 208, step >= 6 ? 12 + half / 2 : width - 12 - half / 2, 270, 'reference');
        if (step >= 2) arrow(svg, width - 12 - half / 2, 208, width - 12 - half / 2, 270, 'reference');
        box(svg, 12, 360, width - 24, 74, param, step >= 5 ? 'accent' : 'stack');
        label(svg, 12, 451, step >= 5 ? 'ref は「変数そのもの」を渡す' : '値渡しでは「中身」をコピーする', { bold: true });
      },
    });
  },
} satisfies VizModule;
