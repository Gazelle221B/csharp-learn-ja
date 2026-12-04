import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const title = 'null 条件演算子で値をたどる';
const summary = 'a?.b?.c ?? d を左から読み、null になったら代わりに d の値を使う流れを試します。';

export default {
  title, summary,
  mount(el, ctx) {
    let nullAt = 'none';
    const notes = () => [
      'a?.b?.c ?? d の結果を求めます。式の結果を求めることを「評価」と呼びます。?. は左側が null なら、その先の値を読み取りません。?? は左側の結果が null のときだけ、右側の d を使います。',
      nullAt === 'a' ? 'a が null なので、a の中の b は読み取りません。その先の c も読まず、a?.b?.c の結果は null になります。' : 'a は null ではないので、a の中にある b を読み取ります。次は b が null かどうかを確認します。',
      nullAt === 'a' ? 'a で打ち切られたため、b と c は読み取りません。これで、存在しないオブジェクトの中を読もうとする例外を防げます。' : nullAt === 'b' ? 'b が null なので c は読み取りません。a?.b?.c の結果を null として次の ?? に進みます。' : nullAt === 'c' ? 'b は null ではないので c を読み取りました。c の値が null なので、?? の左側の結果は null です。' : 'b は null ではないので c を読み取れます。ここでは c の値は「東京」です。',
      nullAt === 'none' ? '左側の結果が「東京」なので、?? の右側 d の値は求めません。式全体の結果は「東京」です。' : '左側の結果が null なので、?? の右側 d の値を求めます。d は「未設定」なので、式全体の結果も「未設定」です。',
    ];
    return mountPlayer(el, ctx, { title, summary, steps: notes,
      setup(controls, reset) {
        const field = document.createElement('label');
        field.className = 'viz-field';
        field.textContent = 'null にする場所 ';
        const select = document.createElement('select');
        select.className = 'viz-input';
        select.setAttribute('aria-label', 'null にする場所');
        for (const [value, text] of [['none', 'すべて値あり'], ['a', 'a を null'], ['b', 'b を null'], ['c', 'c を null']]) {
          const option = document.createElement('option'); option.value = value!; option.textContent = text!; select.append(option);
        }
        select.onchange = () => { nullAt = select.value; reset(); };
        field.append(select); controls.append(field);
      },
      render(stage, step, width) {
        const svg = canvas(stage, width, 450, summary);
        label(svg, 12, 25, 'a?.b?.c ?? d', { size: 18, bold: true });
        const blocked = nullAt === 'a' ? 0 : nullAt === 'b' ? 1 : nullAt === 'c' ? 2 : 3;
        ['a', 'b', 'c'].forEach((name, i) => {
          const y = 48 + i * 96;
          const evaluated = step > 0 && i <= (step === 1 ? 0 : 2) && i <= blocked;
          const text = evaluated ? i === blocked ? 'null → ここで打ち切り' : i === 2 ? '値「東京」を取得' : '値あり → 次へ' : step > 0 && i > blocked ? '読み取らない' : '読み取り待ち';
          box(svg, 12, y, width - 24, 68, [name, text], evaluated ? i === blocked ? 'warning' : 'success' : 'neutral');
          if (i < 2) arrow(svg, width / 2, y + 70, width / 2, y + 94, 'accent');
        });
        arrow(svg, width / 2, 310, width / 2, 338, 'accent');
        box(svg, 12, 340, width - 24, 76, ['?? d（d =「未設定」）', step >= 3 ? `結果「${nullAt === 'none' ? '東京' : '未設定'}」` : '最後に null かどうかを確認'], step >= 3 ? 'success' : 'accent');
      },
    });
  },
} satisfies VizModule;
