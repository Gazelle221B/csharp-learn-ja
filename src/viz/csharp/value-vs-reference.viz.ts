import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const title = '値型・参照型のコピーと ref';
const summary = 'struct の値、class の参照、ref で渡す変数の違いを、代入とメソッド呼び出しで追います。';
const notes = [
  'Point を struct、Counter を class とします。図はローカル変数をスタック、実体をヒープに置く概念モデルで、値型もフィールドや配列要素としてヒープに置かれる場合があります。',
  'struct の b = a は、a の値を b にコピーします。b.X = 9 としても、独立した a.X は 1 のままです。',
  'class の d = c は参照をコピーします。c と d は同じ Counter を指すので、d.X = 9 は c からも見えます。',
  'Change(a) の引数 p は、値渡しされた Point のコピーです。メソッド内で p.X = 20 としても、呼び出し元の a.X は 1 のままです。',
  'Change(c) では参照が引数 q にコピーされます。q.X = 20 は共有した実体を変えますが、q = new Counter() と引数を再代入しても c の参照は変わりません。',
  'Change(ref a) の引数 p は、呼び出し元の変数 a そのものを参照します。p.X = 30 とすると a.X も 30 になり、値型でも元の変数を変更できます。',
  'Replace(ref c) の引数 q から新しい Counter を代入すると、元の変数 c の参照も置き換わります。d は以前の実体を指し続けます。',
];

export default {
  title, summary,
  mount(el, ctx) {
    return mountPlayer(el, ctx, { title, summary, steps: () => notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 585, summary);
        label(svg, 12, 25, 'スタックのローカル変数（概念）', { bold: true });
        const half = (width - 36) / 2;
        box(svg, 12, 42, half, 70, ['struct a', `X = ${step >= 5 ? 30 : 1}`], 'value');
        box(svg, 24 + half, 42, half, 70, ['struct b', step >= 1 ? 'X = 9' : '未作成'], 'value');
        box(svg, 12, 138, half, 70, ['class c', step >= 6 ? '→ 実体 B' : '→ 実体 A'], 'reference');
        box(svg, 24 + half, 138, half, 70, ['class d', step >= 2 ? '→ 実体 A' : '未作成'], 'reference');
        const param = step === 3 ? ['引数 p（コピー）', 'p.X = 20 / a.X = 1'] : step === 4 ? ['引数 q（参照のコピー）', 'q.X = 20'] : step === 5 ? ['引数 p（ref a）', 'p.X = 30 / a.X = 30'] : step === 6 ? ['引数 q（ref c）', 'q = new Counter()'] : ['メソッドの引数', '次へ進めて値渡しと ref を比較'];
        box(svg, 12, 237, width - 24, 74, param, step >= 5 ? 'accent' : 'stack');
        label(svg, 12, 348, 'ヒープ（class の実体）', { bold: true });
        box(svg, 12, 367, width - 24, 66, ['実体 A', `X = ${step >= 4 ? 20 : step >= 2 ? 9 : 1}`], 'heap');
        if (step >= 6) box(svg, 12, 453, width - 24, 64, ['実体 B（新規）', 'X = 0 / c だけが指す'], 'heap');
        arrow(svg, 12 + half / 2, 208, step >= 6 ? 32 : width / 2, step >= 6 ? 453 : 367, 'reference');
        if (step >= 2) arrow(svg, width - 12 - half / 2, 208, width - 30, 367, 'reference');
        label(svg, 12, 560, step >= 5 ? 'ref は「変数そのもの」を渡す' : '値渡しでは「中身」をコピーする', { bold: true });
      },
    });
  },
} satisfies VizModule;
