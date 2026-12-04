import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const title = 'キャンセル要求が伝わるまで';
const summary = 'CancellationTokenSource から二つの処理へ中止の要求が伝わります。各処理が要求を確認して止まる仕組みを、協調的キャンセルと呼びます。';
const notes = [
  'CancellationTokenSource がキャンセルを要求する役を持ちます。そこから取得した token を、止めたい非同期処理 A と B に渡します。',
  'A と B が処理を進めています。token を引数に渡しただけでは処理は止まらず、処理側も token を確認する必要があります。',
  '利用者が中止を選ぶと、呼び出し側が cts.Cancel() を実行します。同じ発行元の token は、キャンセル要求ありの状態になります。',
  'A が token.ThrowIfCancellationRequested() で要求を確認し、OperationCanceledException を投げて通常の処理を抜けます。B はまだ確認場所に着いていません。',
  'B も確認場所に着くと終了します。token 対応の Task.Delay などは内部で確認しますが、独自の長い計算では自分で確認場所を設けます。',
  '呼び出し側は await でキャンセルを受け取り、必要なら OperationCanceledException を catch します。finally などで後片付けを行い、使い終えた CancellationTokenSource を Dispose します。',
];

export default {
  title, summary,
  mount(el, ctx) {
    return mountPlayer(el, ctx, {
      title, summary, steps: () => notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 462, summary);
        const center = width / 2;
        const card = (width - 48) / 2;
        box(svg, 16, 16, width - 32, 66, ['CancellationTokenSource', step >= 2 ? 'cts.Cancel() で要求' : 'cts.Token を取得'], step >= 2 ? 'warning' : 'accent');
        arrow(svg, center, 82, center, 108, 'reference');
        box(svg, 16, 116, width - 32, 66, ['CancellationToken', `IsCancellationRequested = ${step >= 2 ? 'true' : 'false'}`], step >= 2 ? 'warning' : 'reference');
        arrow(svg, center - 20, 182, 16 + card / 2, 232, 'reference');
        arrow(svg, center + 20, 182, width - 16 - card / 2, 232, 'reference');
        box(svg, 16, 242, card, 100, ['非同期処理 A', step >= 3 ? '確認 → 終了' : step >= 1 ? '処理中' : 'token を受け取る', step >= 3 ? 'Canceled' : '確認場所へ進む'], step >= 3 ? 'warning' : 'value');
        box(svg, width - 16 - card, 242, card, 100, ['非同期処理 B', step >= 4 ? '確認 → 終了' : step >= 1 ? '処理中' : 'token を受け取る', step >= 4 ? 'Canceled' : '確認場所へ進む'], step >= 4 ? 'warning' : 'value');
        label(svg, center, 374, '要求 → 各処理の確認 → 終了', { align: 'middle', size: 13 });
        box(svg, 16, 392, width - 32, 56, [step >= 5 ? 'await → catch / finally → Dispose' : '確認するまで処理は進み続ける'], step >= 5 ? 'success' : 'neutral');
      },
    });
  },
} satisfies VizModule;
