import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { box, canvas, label } from '../_lib/svg';

const title = '配列の添字と範囲';
const summary = '配列の何番目かを示す番号を、添字（インデックス）と呼びます。添字や範囲を選んで、どの値が取り出されるかを見ます。';
const items = [10, 20, 30, 40, 50, 60];
const choices = [
  { expr: '^1', start: 5, end: 6, index: true, note: '^1 は末尾から1つ目の要素です。長さ 6 から 1 を引いた添字 5 に対応し、値 60 を取り出します。' },
  { expr: '1..4', start: 1, end: 4, index: false, note: '1..4 は添字 1 から始まり、添字 4 の手前で終わります。添字 1、2、3 の値 20、30、40 を、新しい配列にコピーします。' },
  { expr: '..^2', start: 0, end: 4, index: false, note: '..^2 は先頭から、末尾の2要素の手前までを選びます。終点 ^2 は 6 − 2 = 4 なので、添字 0〜3 の値を新しい配列にコピーします。' },
  { expr: '2..2', start: 2, end: 2, index: false, note: '2..2 は始点と終点が同じで、要素を1つも含みません。結果は長さ 0 の空の配列です。' },
  { expr: '..', start: 0, end: 6, index: false, note: '.. は始点と終点の両方を省略した範囲です。先頭から末尾までの全要素を、新しい配列にコピーします。' },
  { expr: '^0', start: 6, end: 7, index: true, note: '^0 は最後のマスの 1 つ先です。範囲は終わりの位置を含まないので、a[..^0] なら最後のマスまで取れます。a[^0] で存在しないマスを読むと、例外（IndexOutOfRangeException）が起きます。' },
];

export default {
  title, summary,
  mount(el, ctx) {
    let selected = 1;
    return mountPlayer(el, ctx, {
      title, summary,
      steps: () => [
        '配列 a の長さは 6 です。添字は 0 から始まるので、最初の値 10 は a[0]、最後の値 60 は a[5] で取り出します。',
        choices[selected]!.note,
        choices[selected]!.index
          ? selected === 5 ? 'この配列にあるマスの番号は 0〜5 です。添字 6 のマスを読もうとすると、実行中にエラー（例外）が起きます。'
            : 'a[^1] のように添字を 1 つ書くと、そのマスの値だけが返ります。選んだ値を配列として受け取るには、.. で範囲を指定します。'
          : '範囲の長さは「終点 − 始点」です。配列に範囲を使うと結果は別の配列になり、選んだ要素がコピーされます。',
      ],
      setup(controls, reset) {
        const field = document.createElement('label');
        field.className = 'viz-field';
        field.append('a に指定する添字・範囲 ');
        const select = document.createElement('select');
        select.className = 'viz-input';
        choices.forEach((choice, i) => select.add(new Option('a[' + choice.expr + ']', String(i))));
        select.value = String(selected);
        select.addEventListener('change', () => { selected = Number(select.value); reset(); });
        field.append(select);
        controls.append(field);
      },
      render(stage, index, width) {
        const choice = choices[selected]!;
        const columns = width < 480 ? 3 : 6;
        const cell = Math.min(100, (width - 24) / columns);
        const rows = Math.ceil(items.length / columns);
        const svg = canvas(stage, width, rows * 100 + 46, summary);
        items.forEach((value, i) => {
          const x = 12 + i % columns * cell;
          const y = 40 + Math.floor(i / columns) * 100;
          const active = index > 0 && i >= choice.start && i < choice.end;
          label(svg, x + (cell - 8) / 2, y - 12, '[' + i + ']', { size: 14, align: 'middle' });
          box(svg, x, y, cell - 8, 44, [String(value)], active ? 'accent' : 'neutral');
          if (active) label(svg, x + (cell - 8) / 2, y + 68, '選択', { size: 12, align: 'middle' });
        });
        label(svg, 12, rows * 100 + 30, index === 0 ? '元の配列 a（長さ 6）' : '式：a[' + choice.expr + ']', { bold: true });
        if (index > 0) {
          const output = document.createElement('p');
          output.style.overflowWrap = 'anywhere';
          output.textContent = choice.start >= items.length
            ? '結果：IndexOutOfRangeException（範囲外の添字）'
            : choice.index ? '結果の値：' + items[choice.start]
              : '結果の配列：[' + items.slice(choice.start, choice.end).join(', ') + ']（長さ ' + (choice.end - choice.start) + '）';
          stage.append(output);
        }
      },
    });
  },
} satisfies VizModule;
