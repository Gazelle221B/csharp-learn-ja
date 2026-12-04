import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const title = 'ラムダ式が捕まえる変数';
const summary = 'for の変数を共有するラムダ式と、ループ内のコピーを捕まえる修正を比べます。';
const notes = [
  'for (int i = 0; i < 3; i++) の中で、後から i を表示するラムダ式を三つ保存します。ラムダ式の本体は、保存した時点では実行されません。',
  '最初のラムダ式 () => i を作ると、外側の変数 i を捕まえます。作った瞬間の数値 0 を固定するのではなく、後で同じ変数を読み取ります。',
  '次の二つのラムダ式も、同じ for の変数 i を捕まえます。ループが終わると i は 3 になり、三つともこの一つの変数を見ています。',
  'ループの後で三つを実行すると、出力は 3、3、3 になります。ラムダ式が変数を使えるように覚えているため、ループを抜けても i を読めます。これを変数のキャプチャと呼びます。',
  '直すにはループ本体で int copy = i; を宣言し、() => copy を保存します。本体に入るたびに別の copy ができるので、各ラムダ式が別々の変数を捕まえます。',
  '修正後に実行すると 0、1、2 が得られます。現在の C# の foreach では、1 周するたびに別のループ変数を使います。',
];

export default {
  title, summary,
  mount(el, ctx) {
    return mountPlayer(el, ctx, { title, summary, steps: () => notes,
      render(stage, step, width) {
        const fixed = step >= 4;
        const svg = canvas(stage, width, 490, summary);
        label(svg, 12, 25, fixed ? '修正　int copy = i;' : 'for (int i = 0; i < 3; i++)', { bold: true });
        box(svg, 12, 46, width - 24, 70, [fixed ? '保存するラムダ式　() => copy' : '保存するラムダ式　() => i', '呼び出すまで本体は実行しない'], 'accent');
        for (let i = 0; i < 3; i++) {
          const y = 150 + i * 82;
          const created = step >= 2 || (step === 1 && i === 0);
          const leftWidth = Math.min(140, (width - 70) / 2);
          box(svg, 12, y, leftWidth, 60, [`ラムダ ${i + 1}`, created ? '変数を参照' : 'まだ未作成'], created ? 'reference' : 'neutral');
          if (fixed) {
            box(svg, width - leftWidth - 12, y, leftWidth, 60, [`copy ${i + 1}`, `値 = ${i}`], 'value');
            arrow(svg, 14 + leftWidth, y + 30, width - leftWidth - 14, y + 30, 'reference');
          } else if (created) {
            arrow(svg, 14 + leftWidth, y + 30, width - leftWidth - 14, 262, 'reference');
          }
        }
        if (!fixed) {
          const rightWidth = Math.min(140, (width - 70) / 2);
          box(svg, width - rightWidth - 12, 220, rightWidth, 84, ['共有変数 i', `値 = ${step >= 2 ? 3 : 0}`], 'value');
        }
        box(svg, 12, 416, width - 24, 60, ['ループ終了後の出力', step === 3 ? '3、3、3' : step >= 5 ? '0、1、2' : 'まだ実行していない'], step === 3 || step >= 5 ? 'success' : 'neutral');
      },
    });
  },
} satisfies VizModule;
