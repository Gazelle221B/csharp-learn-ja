import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const title = 'List<T> が大きくなる仕組み';
const summary = 'Count と Capacity を比べ、配列が満杯になったときに要素を移す様子を追います。';

const steps = [
  '空のリストなので、入っている値の数（Count）は 0 です。値を置くためにリストが持つ配列の枠の数（Capacity）も 0 です。',
  'Add(10) で最初の値を入れます。この例では .NET の標準の動きに合わせ、4 枠をまとめて用意します。残り 3 枠は空きです。',
  'Add(20) は空いている 1 番の枠を使います。Count は 2 になりますが、空きがあるので配列はそのままです。',
  'Add(30) で Count は 3 になります。最後の 1 枠がまだ空いています。',
  'Add(40) で 4 枠が全部埋まり、Count と Capacity が同じになります。',
  'Add(50) のときは 4 枠が埋まっているので、新しく 8 枠の配列を用意します。配列を用意する段階と値を写す段階は、同じ 1 回の Add の途中です。',
  '古い配列の 4 要素を、新しい配列の同じ添字にコピーします。リストが使う配列を切り替えても、もとの要素の順序は保たれます。',
  '空いた 4 番の枠に 50 を入れて Add が完了しました。Count は 5、Capacity は 8 です。多くの Add は空き枠に置くだけで済みます。',
];

function array(
  svg: SVGSVGElement, width: number, y: number,
  heading: string, capacity: number, count: number, freshIndex = -1,
) {
  label(svg, 4, y + 10, heading, { bold: true });
  const columns = width >= 420 ? 8 : 4;
  const cellWidth = Math.floor((width - 8 - (columns - 1) * 6) / columns);
  for (let index = 0; index < capacity; index += 1) {
    const x = 4 + (index % columns) * (cellWidth + 6);
    const rowY = y + 26 + Math.floor(index / columns) * 56;
    box(svg, x, rowY, cellWidth, 50, [`[${index}]`, index < count ? String((index + 1) * 10) : '空き'],
      index === freshIndex ? 'success' : index < count ? 'value' : 'neutral');
  }
  if (!capacity) box(svg, 4, y + 26, width - 8, 50, ['まだ枠がありません']);
}

export default {
  title,
  summary,
  mount(el, ctx) {
    return mountPlayer(el, ctx, {
      title, summary, steps: () => steps,
      render(stage, step, width) {
        const moving = step === 5 || step === 6;
        const count = step <= 4 ? step : moving ? 4 : 5;
        const capacity = step === 0 ? 0 : step <= 4 ? 4 : 8;
        const wrap = capacity === 8 && width < 420 ? 56 : 0;
        const svg = canvas(stage, width, (moving ? 218 : 112) + wrap,
          `Count ${count}、Capacity ${capacity}`);
        label(svg, 4, 14, `Count = ${count}   /   Capacity = ${capacity}`, { bold: true });
        if (moving) {
          array(svg, width, 30, '古い配列・4 枠', 4, 4);
          arrow(svg, width / 2, 109, width / 2, 135, step === 6 ? 'accent' : 'neutral');
          label(svg, width / 2 + 10, 121, step === 6 ? '4 要素をコピー' : '8 枠を用意', { size: 12 });
          array(svg, width, 138, '新しい配列・8 枠', 8, step === 6 ? 4 : 0);
        } else {
          array(svg, width, 30, '内部配列', capacity, count, count - 1);
        }
      },
    });
  },
} satisfies VizModule;
