import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const title = 'virtual と new のメソッド選択';
const summary = '基底型の変数から呼ぶとき、override と new による隠蔽で選ばれるメソッドが変わります。';
const notes = [
  'Base x = new Derived(); とすると、変数 x の宣言された型は Base、指している実体の型は Derived です。メソッドを選ぶときは、この二つを区別します。',
  'Base.Speak() を virtual、Derived.Speak() を override として x.Speak() を呼びます。実体の型に対応する仮想メソッドを選ぶ仕組みが働きます。',
  '実体は Derived なので Derived.Speak() が実行され、「派生」が返ります。図のメソッド表は、実行時の選択を説明するための概念モデルです。',
  '別のメソッド Name() を Derived で new と宣言して隠した場合を見ます。Base 型の x から x.Name() を呼ぶと、Base.Name() が選ばれます。',
  '((Derived)x).Name() のように Derived 型として呼ぶと Derived.Name() が選ばれます。new による隠蔽では、呼び出し側で使う型が選択に関わります。',
];

export default {
  title, summary,
  mount(el, ctx) {
    return mountPlayer(el, ctx, { title, summary, steps: () => notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 460, summary);
        box(svg, 12, 12, width - 24, 70, ['Base x = new Derived();', '変数の型 Base / 実体 Derived'], 'reference');
        arrow(svg, width / 2, 84, width / 2, 112, 'reference');
        const isNew = step >= 3;
        box(svg, 12, 114, width - 24, 88, [isNew ? 'Name()（new で隠す）' : 'Speak()（virtual / override）', isNew ? '呼び出し側で使う型を確認' : '実体の型のメソッド表を確認'], 'accent');
        arrow(svg, width / 2, 204, width / 2, 232, 'accent');
        const baseSelected = step === 3;
        box(svg, 12, 234, width - 24, 66, ['Base', isNew ? 'Name() → 「基底」' : 'virtual Speak() → 「基底」'], baseSelected ? 'success' : 'neutral');
        box(svg, 12, 318, width - 24, 66, ['Derived', isNew ? 'new Name() → 「派生」' : 'override Speak() → 「派生」'], step === 2 || step === 4 ? 'success' : 'heap');
        const result = step === 2 || step === 4 ? '実行結果　派生' : step === 3 ? '実行結果　基底' : '次へ進むと呼び出し先が決まる';
        label(svg, 12, 426, result, { bold: true, tone: 'success' });
      },
    });
  },
} satisfies VizModule;
