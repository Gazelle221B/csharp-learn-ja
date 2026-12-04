import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const title = 'クラスからインスタンスを作る';
const summary = '設計図から二つの実体を作り、参照のコピーで同じ実体を共有する様子を示します。';
const notes = [
  'class Lamp { public bool IsOn; } は、Lamp が持つデータを決める設計図です。ここでは参照と実体の関係を、変数領域とヒープの概念モデルで示します。',
  'var a = new Lamp(); で実体 A を作ります。変数 a が持つのは実体を指す参照で、IsOn の初期値は false です。',
  'var b = new Lamp(); は別の実体 B を作ります。同じクラスから作っても、A と B はそれぞれ独立したデータを持ちます。',
  'var c = a; は参照をコピーするので、a と c は実体 A を共有します。この代入では Lamp の実体は増えません。',
  'c.IsOn = true; とすると、共有している実体 A のデータが変わります。a.IsOn も true になり、別の実体を指す b.IsOn は false のままです。',
];

export default {
  title, summary,
  mount(el, ctx) {
    return mountPlayer(el, ctx, { title, summary, steps: () => notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 480, summary);
        box(svg, 12, 12, width - 24, 66, ['class Lamp（設計図）', 'bool IsOn'], 'accent');
        label(svg, 12, 108, '変数の領域（参照を保存）', { bold: true });
        const cell = (width - 40) / 3;
        ['a', 'b', 'c'].forEach((name, i) => {
          const ready = step >= [1, 2, 3][i]!;
          box(svg, 12 + i * (cell + 8), 124, cell, 66, [name, ready ? `→ ${i === 1 ? 'B' : 'A'}` : '未作成'], ready ? 'reference' : 'neutral');
        });
        label(svg, 12, 240, 'ヒープ（実体を保存）', { bold: true });
        box(svg, 12, 258, width - 24, 76, step >= 1 ? ['実体 A', `IsOn = ${step >= 4 ? 'true' : 'false'}`] : ['実体 A はまだない'], step >= 4 ? 'success' : 'heap');
        box(svg, 12, 360, width - 24, 76, step >= 2 ? ['実体 B', 'IsOn = false'] : ['実体 B はまだない'], 'heap');
        if (step >= 1) arrow(svg, 12 + cell / 2, 190, 32, 258, 'reference');
        if (step >= 2) arrow(svg, width / 2, 190, width - 30, 360, 'reference');
        if (step >= 3) arrow(svg, width - 12 - cell / 2, 190, width - 55, 258, 'reference');
        label(svg, 12, 466, step >= 4 ? 'a.IsOn = true / b.IsOn = false' : 'new ごとに新しい実体を作る');
      },
    });
  },
} satisfies VizModule;
