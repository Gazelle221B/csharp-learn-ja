import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const title = '再帰呼び出しとコールスタック';
const summary = 'Factorial(3) が同じメソッドを呼ぶと、呼び出しごとの記録が積み重なります。この重なりをコールスタックと呼びます。';
const notes = [
  'Factorial(n) は n が 1 以下なら 1 を返します。n が 2 以上なら、n × Factorial(n - 1) を返します。受け取った n や途中の値をしまう呼び出しごとの枠を、フレームと呼びます。',
  'Factorial(3) は Factorial(2) を呼びます。n = 3 の枠を残して、その上に n = 2 の枠を重ねます。',
  'Factorial(2) は Factorial(1) を呼びます。先に呼ばれた処理は、呼び出した相手から戻るまで掛け算を待ちます。',
  'Factorial(1) は終了条件に当たるので 1 を返します。いちばん上の枠が外れ、待っていた Factorial(2) に結果が届きます。',
  'Factorial(2) は受け取った 1 をローカル変数 child に入れ、2 × 1 = 2 を返します。次に Factorial(3) の処理が再開します。',
  'Factorial(3) は child = 2 を使って 3 × 2 = 6 を返します。皿を重ねたときのように、最後に載せた枠から外れていきます。',
];

export default {
  title, summary,
  mount(el, ctx) {
    return mountPlayer(el, ctx, { title, summary, steps: () => notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 405, summary);
        label(svg, 14, 24, '呼び出しの記録（概念モデル）', { bold: true });
        const active = [1, 2, 3, 2, 1, 0][step] ?? 0;
        const top = 58;
        for (let i = 0; i < 3; i++) {
          const n = 3 - i;
          const y = top + (2 - i) * 92;
          const exists = i < active;
          const child = step === 3 && i === 1 ? '1（受け取り）' : step === 4 && i === 0 ? '2（受け取り）' : '未確定';
          box(svg, 14, y, width - 28, 76, exists ? [`Factorial(${n})　n = ${n}`, `child = ${n === 1 ? '呼び出さない' : child}`] : [`Factorial(${n})`, step > 2 ? '結果を返して終了' : 'まだ呼び出していない'], exists ? 'stack' : 'neutral');
          if (exists && i > 0) arrow(svg, width - 32, y + 88, width - 32, y + 76, 'accent');
        }
        label(svg, 14, 365, step >= 3 ? `返す値　${[1, 2, 6][step - 3]}` : '下から呼び出し / 上から戻る', { tone: step >= 3 ? 'success' : 'neutral', bold: true });
        label(svg, 14, 391, '終了条件で呼び出しを止める');
      },
    });
  },
} satisfies VizModule;
