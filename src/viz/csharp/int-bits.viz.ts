import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { box, canvas, label } from '../_lib/svg';

const title = '整数のビットと桁あふれ';
const summary = 'byte、int、long のビット列を調べ、unchecked の加算で最大値を越える様子を追います。';
type IntegerType = 'byte' | 'int' | 'long';
const sizes: Record<IntegerType, number> = { byte: 8, int: 32, long: 64 };

export default {
  title, summary,
  mount(el, ctx) {
    let type: IntegerType = 'int';
    let input = '2147483646';
    const parse = () => {
      try {
        if (!/^[+-]?\d+$/.test(input.trim())) return undefined;
        const value = BigInt(input.trim());
        const bits = sizes[type];
        const min = type === 'byte' ? 0n : -(1n << BigInt(bits - 1));
        const max = type === 'byte' ? 255n : (1n << BigInt(bits - 1)) - 1n;
        return value >= min && value <= max ? value : undefined;
      } catch { return undefined; }
    };
    return mountPlayer(el, ctx, {
      title, summary,
      steps: () => Array.from({ length: 4 }, (_, i) => {
        const start = parse();
        if (start === undefined) return '選んだ型の範囲内で整数を入力してください。小数や桁区切りのカンマは使いません。';
        const raw = start + BigInt(i);
        const result = type === 'byte' ? BigInt.asUintN(8, raw) : BigInt.asIntN(sizes[type], raw);
        if (i === 0) return type === 'byte'
          ? 'byte は 8 ビットの符号なし整数で、0〜255 を表します。各マスは 0 か 1 を保持し、右端が 1 の位です。'
          : type + ' は ' + sizes[type] + ' ビットの符号付き整数です。負の値には 2 の補数を使い、先頭ビットが 1 になります。';
        return raw === result
          ? '前の段階から 1 を足して ' + result + ' になりました。右端から加算し、1 にさらに 1 を足すと左へ桁上がりします。'
          : '加算の数学上の結果は ' + raw + ' ですが、保持できるビット数を越えた部分が落ち、' + result + ' になります。ここでは unchecked を想定し、checked では例外になる点に注意してください。';
      }),
      setup(controls, reset) {
        const field = document.createElement('label');
        field.className = 'viz-field';
        field.append('整数の型 ');
        const select = document.createElement('select');
        select.className = 'viz-input';
        for (const name of ['byte', 'int', 'long'] as const) select.add(new Option(name, name));
        select.value = type;
        field.append(select);
        const numberLabel = document.createElement('label');
        numberLabel.className = 'viz-field';
        numberLabel.append('開始する値 ');
        const number = document.createElement('input');
        number.className = 'viz-input';
        number.type = 'text';
        number.inputMode = 'text';
        number.value = input;
        numberLabel.append(number);
        const maximum = document.createElement('button');
        maximum.type = 'button';
        maximum.textContent = '最大値の1つ手前';
        maximum.setAttribute('aria-label', '選んだ型の最大値の1つ手前から試す');
        const setMaximum = () => {
          input = type === 'byte' ? '254' : ((1n << BigInt(sizes[type] - 1)) - 2n).toString();
          number.value = input;
          reset();
        };
        select.addEventListener('change', () => { type = select.value as IntegerType; setMaximum(); });
        number.addEventListener('input', () => { input = number.value; reset(); });
        maximum.addEventListener('click', setMaximum);
        controls.append(field, numberLabel, maximum);
      },
      render(stage, index, width) {
        const value = parse();
        if (value === undefined) {
          const message = document.createElement('p');
          message.textContent = '入力を確認してください。byte は 0〜255、int と long はそれぞれの符号付き整数の範囲で指定します。';
          stage.append(message);
          return;
        }
        const bits = sizes[type];
        const raw = value + BigInt(index);
        const result = type === 'byte' ? BigInt.asUintN(bits, raw) : BigInt.asIntN(bits, raw);
        const binary = BigInt.asUintN(bits, result).toString(2).padStart(bits, '0');
        const columns = width < 600 ? 8 : 16;
        const cell = Math.min(40, (width - 24) / columns);
        const svg = canvas(stage, width, Math.ceil(bits / columns) * 54 + 44, summary);
        [...binary].forEach((bit, i) => {
          const x = 12 + (i % columns) * cell;
          const y = 28 + Math.floor(i / columns) * 54;
          box(svg, x, y, cell - 3, 30, [bit], i === 0 && type !== 'byte' ? 'warning' : bit === '1' ? 'value' : 'neutral');
          label(svg, x + (cell - 3) / 2, y - 6, String(bits - i - 1), { size: 12, align: 'middle' });
        });
        const resultText = document.createElement('p');
        resultText.style.overflowWrap = 'anywhere';
        resultText.textContent = type + ' の値 = ' + result + '（開始値に +' + index + '）';
        const legend = document.createElement('p');
        legend.textContent = type === 'byte' ? '上の数字はビット位置。右端の位置 0 は 1 の位です。' : '上の数字はビット位置。先頭は符号を含み、残りと合わせて 2 の補数で値を表します。';
        stage.append(resultText, legend);
      },
    });
  },
} satisfies VizModule;
