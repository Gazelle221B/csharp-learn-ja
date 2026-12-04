import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { box, canvas, label } from '../_lib/svg';

const title = 'double の近似とビット列';
const summary = 'double の符号 1 ビット、指数 11 ビット、仮数部 52 ビットと、小数の丸め誤差を見ます。';

export default {
  title, summary,
  mount(el, ctx) {
    let input = '0.1';
    const values = () => [Number(input), 0.2, 0.1 + 0.2, 0.3, 0.1 + 0.2];
    return mountPlayer(el, ctx, {
      title, summary,
      steps: () => [
        input.trim() === '' ? '調べる数を入力してください。0.1 や 1e-3 のような表記で、double の 64 ビットを確認できます。'
          : Number.isNaN(Number(input)) ? 'この入力は数値に変換できず、NaN（数ではない値）になりました。NaN も特別なビットパターンを持ち、通常の有限値とは区別されます。'
          : '入力した数を double に変換したときの 64 ビットを表示します。例えば 0.1 は 2 進数では循環するため、有限の桁数に丸めた近似値として保存されます。',
        '0.2 も 2 進数では有限の桁で書けません。符号 1 ビット、指数 11 ビット、仮数部 52 ビットという限られた領域で、最も近い値に丸めます。',
        '0.1 + 0.2 の結果は 0.30000000000000004 になります。すでに近似された値どうしを足し、計算結果も double の桁数に丸めるためです。',
        'double の 0.3 は、直前の加算結果と隣り合う別の値です。そのため 0.1 + 0.2 == 0.3 は false になり、同じ値だと比較できません。',
        'C# の decimal で 0.1m + 0.2m を計算すると 0.3m になります。decimal は 10 進数を基に表現するのでこの例は正確ですが、1m / 3m のように丸めが必要な計算もあります。',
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
          help.textContent = '小数または指数形式（例 1e-3）で値を入力してください。';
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
          '符 = 符号（1ビット） / 指 = 指数（11ビット） / 仮 = 仮数部（52ビット）',
          '通常の表示 = ' + (Object.is(value, -0) ? '-0' : String(value)),
          '有効数字21桁の表示 = ' + value.toPrecision(21),
          '指数の保存値 = ' + exponent + (exponent > 0 && exponent < 2047 ? '、2の指数 = ' + (exponent - 1023) : '（0 または 2047 はゼロ・非正規化数・無限大・NaN の特別な表現）'),
          index === 4 ? '比較：double は 0.30000000000000004 / decimal は 0.3m' : '通常の有限値は (−1)^符号 × 1.仮数部 × 2^(指数−1023) で表します。',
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
