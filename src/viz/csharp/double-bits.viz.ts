import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { box, canvas, label } from '../_lib/svg';

const title = 'double の丸め誤差とビット列';
const summary = 'double は小数を 64 個の 0 と 1 で表します。0.1 と 0.2 を足して、小さなずれ（丸め誤差）が出る様子を見ます。';

export default {
  title, summary,
  mount(el, ctx) {
    let input = '0.1';
    const values = () => [Number(input), 0.2, 0.1 + 0.2, 0.3, 0.1 + 0.2];
    return mountPlayer(el, ctx, {
      title, summary,
      steps: () => [
        input.trim() === '' ? '調べる数を入力してください。0.1 や 1e-3 のような表記で、double の 64 ビットを確認できます。'
          : Number.isNaN(Number(input)) ? 'この入力は数として読めません。図では「数ではない」を表す特別な値 NaN を、0 と 1 の並びで示します。'
          : '入力した数を表す 64 ビットを表示します。たとえば 0.1 を 0 と 1 だけで書くと、小数点の右で同じ並びが続きます。使える桁数で最も近い値に丸めます。これを近似値と呼びます。',
        '0.2 も 0 と 1 だけでは、決まった桁数に収まりません。たとえば 10 進数で 1 ÷ 3 が 0.333… と続くのと似ています。double では、表せる中で最も近い値に丸めて保存します。',
        '0.1 + 0.2 の結果は 0.30000000000000004 になります。丸めて保存した 0.1 と 0.2 を足し、その答えも double で表せる値に丸めるためです。',
        'double に保存した 0.3 は、直前の足し算の結果より 1 つ下の値です。そのため、等しいかを調べる 0.1 + 0.2 == 0.3 は false になります。',
        'C# の decimal で 0.1m + 0.2m を計算すると、正確に 0.3m になります。decimal は 10 進数で値を保存します。1m / 3m のように、10 進数でも丸めが必要な計算はあります。',
      ],
      setup(controls, reset) {
        const field = document.createElement('label');
        field.className = 'viz-field';
        field.append('調べる double ');
        const number = document.createElement('input');
        number.type = 'text';
        number.className = 'viz-input';
        number.inputMode = 'decimal';
        number.value = input;
        number.addEventListener('input', () => { input = number.value; reset(); });
        field.append(number);
        controls.append(field);
      },
      render(stage, index, width) {
        const value = values()[index]!;
        if (!input.trim() && index === 0) {
          const help = document.createElement('p');
          help.textContent = '0.001 や、それを短く書いた 1e-3（指数形式）などを入力してください。';
          stage.append(help);
          return;
        }
        const buffer = new ArrayBuffer(8);
        const view = new DataView(buffer);
        view.setFloat64(0, value, false);
        const bits = view.getBigUint64(0, false).toString(2).padStart(64, '0');
        const columns = width < 600 ? 8 : 16;
        const cell = Math.min(40, (width - 24) / columns);
        const svg = canvas(stage, width, (64 / columns) * 51 + 36, summary);
        [...bits].forEach((bit, i) => {
          const x = 12 + i % columns * cell;
          const y = 23 + Math.floor(i / columns) * 51;
          box(svg, x, y, cell - 3, 30, [bit], i === 0 ? 'warning' : i < 12 ? 'accent' : 'value');
          label(svg, x + (cell - 3) / 2, y - 5, i === 0 ? '符' : i < 12 ? '指' : '仮', { size: 12, align: 'middle' });
        });
        const exponent = Number.parseInt(bits.slice(1, 12), 2);
        const details = [
          '符号（符）はプラスかマイナスかを示す 1 ビットです。指数（指）は小数点の位置を調整する 11 ビットです。仮数部（仮）は値の細かい桁を記録する 52 ビットです。',
          '通常の表示 = ' + (Object.is(value, -0) ? '-0' : String(value)),
          '先頭の 0 を数えず 21 桁で表示（有効数字）= ' + value.toPrecision(21),
          '指数の保存値 = ' + exponent + (exponent > 0 && exponent < 2047 ? '。1023 を引くと、2 の何乗を掛けるかが分かります。2 の指数 = ' + (exponent - 1023) : '。0 と 2047 は、ゼロや無限大、NaN などに使います。0 はゼロにごく近い値（非正規化数）にも使います。'),
          index === 4 ? '比較：double は 0.30000000000000004 / decimal は 0.3m' : '指数の保存値が 1〜2046 のとき、仮数部の前に 1. を付けます。2 の指数が −3 なら、その値を 2 で 3 回割ります。最後に符号を付けます。',
        ];
        for (const text of details) {
          const p = document.createElement('p');
          p.style.overflowWrap = 'anywhere';
          p.textContent = text;
          stage.append(p);
        }
      },
    });
  },
} satisfies VizModule;
