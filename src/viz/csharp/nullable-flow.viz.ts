import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const title = 'null 条件演算子の評価';
const summary = 'a?.b?.c ?? d を左から評価し、null に出会う位置と既定値の選択を試します。';

export default {
  title, summary,
  mount(el, ctx) {
    let nullAt = 'none';
    const notes = () => [
      'a?.b?.c ?? d を評価します。?. は左側が null ならメンバーへのアクセスを打ち切り、?? は左側の結果が null のときだけ右側の d を使います。',
      nullAt === 'a' ? 'a が null なので b にはアクセスしません。a?.b?.c の結果は null となり、後続のメンバーアクセスも打ち切られます。' : 'a は null ではないので、a のメンバー b を読み取ります。?. を通過して次の確認へ進みます。',
      nullAt === 'a' ? 'a で打ち切られたため b と c は読み取りません。存在しないオブジェクトへのメンバーアクセスを避けています。' : nullAt === 'b' ? 'b が null なので c は読み取りません。a?.b?.c の結果を null として次の ?? に進みます。' : nullAt === 'c' ? 'b は null ではないので c を読み取りました。c 自身の値が null なので、式の結果も null です。' : 'b は null ではないので c を読み取れます。ここでは c の値は「東京」です。',
      nullAt === 'none' ? '左側の結果が「東京」なので、?? の右側 d は評価しません。式全体の結果は「東京」です。' : '左側の結果が null なので、?? の右側 d を評価します。d を「未設定」としたため、式全体の結果は「未設定」です。',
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
          const text = evaluated ? i === blocked ? 'null → ここで打ち切り' : i === 2 ? '値「東京」を取得' : '値あり → 次へ' : step > 0 && i > blocked ? '読み取らない' : '評価待ち';
          box(svg, 12, y, width - 24, 68, [name, text], evaluated ? i === blocked ? 'warning' : 'success' : 'neutral');
          if (i < 2) arrow(svg, width / 2, y + 70, width / 2, y + 94, 'accent');
        });
        arrow(svg, width / 2, 310, width / 2, 338, 'accent');
        box(svg, 12, 340, width - 24, 76, ['?? d（d =「未設定」）', step >= 3 ? `結果「${nullAt === 'none' ? '東京' : '未設定'}」` : '最後に null かどうかを確認'], step >= 3 ? 'success' : 'accent');
      },
    });
  },
} satisfies VizModule;
