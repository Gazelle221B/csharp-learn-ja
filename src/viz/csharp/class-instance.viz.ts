import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const title = 'クラスからインスタンスを作る';
const summary = '同じ設計図（クラス）から照明を 2 つ作ります。同じ照明を指す変数なら、どちらから読んでも点灯状態は同じです。';
const notes = [
  'class Lamp { public bool IsOn; } は、照明の設計図です。図の下側は、作ったもの（インスタンス）を置く場所です。この置き場所をヒープと呼びます。',
  'var a = new Lamp(); で照明 A を作ります。a には照明 A を指す目印（参照）が入ります。照明の IsOn は false（消灯）で始まります。',
  'var b = new Lamp(); は別の照明 B を作ります。同じ設計図でも、照明 A と B はそれぞれ自分の点灯状態を持ちます。',
  'var c = a; は、a に入った目印だけを c に写します（参照のコピー）。矢印のとおり、a と c は同じ照明 A を指します。',
  'c.IsOn = true; で照明 A が点灯します。a も同じ照明を指すので、a.IsOn も true です。別の照明を指す b.IsOn は false のままです。',
];

export default {
  title, summary,
  mount(el, ctx) {
    return mountPlayer(el, ctx, { title, summary, steps: () => notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 480, summary);
        box(svg, 12, 12, width - 24, 66, ['class Lamp（設計図）', 'bool IsOn'], 'accent');
        label(svg, 12, 108, '変数（照明を指す参照）', { bold: true });
        const cell = (width - 40) / 3;
        ['a', 'b', 'c'].forEach((name, i) => {
          const ready = step >= [1, 2, 3][i]!;
          box(svg, 12 + i * (cell + 8), 124, cell, 66, [name, ready ? `→ ${i === 1 ? 'B' : 'A'}` : '未作成'], ready ? 'reference' : 'neutral');
        });
        label(svg, 12, 240, 'ヒープ（照明の置き場所）', { bold: true });
        box(svg, 12, 258, width - 24, 76, step >= 1 ? ['照明 A', `IsOn = ${step >= 4 ? 'true' : 'false'}`] : ['照明 A はまだない'], step >= 4 ? 'success' : 'heap');
        box(svg, 12, 360, width - 24, 76, step >= 2 ? ['照明 B', 'IsOn = false'] : ['照明 B はまだない'], 'heap');
        if (step >= 1) arrow(svg, 12 + cell / 2, 190, 32, 258, 'reference');
        if (step >= 2) arrow(svg, width / 2, 190, width - 30, 360, 'reference');
        if (step >= 3) arrow(svg, width - 12 - cell / 2, 190, width - 55, 258, 'reference');
        label(svg, 12, 466, step >= 4 ? 'a.IsOn = true / b.IsOn = false' : 'new ごとに新しい照明を作る');
      },
    });
  },
} satisfies VizModule;
