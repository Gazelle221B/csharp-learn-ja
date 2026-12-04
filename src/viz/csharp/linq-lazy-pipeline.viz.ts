import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

type Mode = 'lazy' | 'before' | 'after';
interface Frame { note: string; input: string; where: string; select: string; result: string; active: number }
const title = 'LINQ はいつ値を処理する？';
const summary = '値を順に取り出すことを列挙と呼びます。LINQ で偶数を十倍し、二つ受け取る処理を追います。ToList で結果を保存する位置と、もう一度列挙するときの違いを比べます。';

function frames(mode: Mode): Frame[] {
  const eager = mode === 'before';
  const list = mode !== 'lazy';
  const result: Frame[] = [{ note: '元の配列は [1, 2, 3, 4, 5, 6] です。LINQ の Where は条件に合う値を選び、Select は値を別の値に変えます。Take(2) は先頭の二つを取り、ToList() は結果をリストに保存します。Where と Select をつないだ時点では、値の処理は始まりません。', input: 'まだ取り出していない', where: '偶数だけ通す', select: '値を十倍する', result: 'まだ空', active: 0 }];
  const values: number[] = [];
  for (let n = 1; n <= (eager ? 6 : 4); n++) {
    result.push({ note: `${list ? 'ToList()' : '値を取り出す側'}が次の値を求め、元の配列から ${n} を読みます。Where で偶数かどうかを調べます。`, input: String(n), where: `${n} % 2 == 0 ?`, select: '次の値を待つ', result: values.join(', ') || 'まだ空', active: 1 });
    if (n % 2) {
      result.push({ note: `${n} は奇数なので Where で除外されます。Select は呼ばれず、元の配列の次の要素を取りに戻ります。`, input: String(n), where: `${n} を除外`, select: '呼び出されない', result: values.join(', ') || 'まだ空', active: 1 });
    } else {
      values.push(n * 10);
      result.push({ note: `${n} は偶数なので通過し、Select が ${n} × 10 = ${n * 10} を作ります。${eager ? 'Take の手前にあるリストへ保存します。' : `Take が ${values.length} 個目として受け取ります。`}`, input: String(n), where: `${n} を通す`, select: `${n} → ${n * 10}`, result: values.join(', '), active: 2 });
    }
  }
  result.push({ note: eager ? 'Take の前の ToList() は、元の配列を最後まで処理して [20, 40, 60] を保存しました。そのリストから Take(2) が [20, 40] を取り出します。' : `Take(2) が二つ受け取ったので、値を取り出すのを止めます。5 と 6 は調べられません。${list ? 'この結果 [20, 40] を ToList() が保存します。' : '結果を保存するリストは作られていません。'}`, input: eager ? '6 まで読んだ' : '4 まで読んだ', where: '取り出し終了', select: '取り出し終了', result: eager ? '保存 20,40,60 → 20,40' : '20, 40', active: 3 });
  result.push({ note: mode === 'lazy' ? '同じ処理手順からもう一度値を取り出すと、配列の 1 から読み直します。この処理手順をクエリと呼びます。1 は再び Where で除外され、Select には届きません。' : 'できあがったリストからもう一度値を取り出すと、保存済みの値を読みます。元の配列の Where と Select は再実行されません。', input: mode === 'lazy' ? '2回目 / 1' : '元の配列は読まない', where: mode === 'lazy' ? '1 を再び除外' : '再実行なし', select: mode === 'lazy' ? '呼び出されない' : '再実行なし', result: mode === 'lazy' ? '2回目はまだ空' : '20, 40', active: mode === 'lazy' ? 1 : 3 });
  if (mode === 'lazy') result.push({ note: '続いて 2 を読み直し、Where を通って Select が再び 20 を作ります。このクエリが覚えているのは処理手順です。列挙を始め直すたびに、最初から処理します。', input: '2回目 / 2', where: '2 を再び通す', select: '2 → 20 を再計算', result: '2回目の結果 20', active: 2 });
  return result;
}

export default {
  title, summary,
  mount(el, ctx) {
    let mode: Mode = 'lazy';
    let sequence = frames(mode);
    return mountPlayer(el, ctx, {
      title, summary, steps: () => sequence.map(frame => frame.note),
      setup(controls, reset) {
        const field = document.createElement('label');
        field.className = 'viz-field';
        field.append('結果を保存する位置 ');
        const select = document.createElement('select');
        select.className = 'viz-input';
        for (const [value, text] of [['lazy', 'ToList なし'], ['before', 'Take の前に ToList'], ['after', 'Take の後に ToList']]) {
          const option = document.createElement('option'); option.value = value; option.textContent = text; select.append(option);
        }
        select.addEventListener('change', () => { mode = select.value as Mode; sequence = frames(mode); reset(); });
        field.append(select); controls.append(field);
      },
      render(stage, step, width) {
        const frame = sequence[step];
        const svg = canvas(stage, width, 456, summary);
        const entries = [
          ['元の配列', frame.input],
          ['Where(x => x % 2 == 0)', frame.where],
          ['Select(x => x * 10)', frame.select],
          [mode === 'before' ? 'ToList() → Take(2)' : mode === 'after' ? 'Take(2) → ToList()' : 'Take(2)', frame.result],
        ];
        entries.forEach((lines, index) => {
          const y = 18 + index * 104;
          box(svg, 14, y, width - 28, 76, lines, frame.active === index ? 'accent' : index === 3 ? 'value' : 'neutral');
          if (index < 3) arrow(svg, width / 2, y + 76, width / 2, y + 100, 'reference');
        });
        label(svg, width / 2, 448, '要求に応じて一つずつ取り出す', { align: 'middle', size: 13 });
      },
    });
  },
} satisfies VizModule;
