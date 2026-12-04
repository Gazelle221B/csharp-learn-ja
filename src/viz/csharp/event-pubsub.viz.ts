import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const title = 'イベントの購読と通知';
const summary = '発行側に二つの処理を登録し、通知を届け、購読解除後の通知先を比較します。';
const notes = [
  '温度計がイベントの発行側です。画面表示と記録処理は、まだ通知先として登録されていません。',
  'Changed += Show で画面表示を登録します。温度計は、通知時に Show を呼び出せるように覚えておきます。',
  'Changed += Log で記録処理も登録します。一つのイベントに複数の処理を購読させられます。',
  '温度計の中で Changed?.Invoke() を実行すると、登録順に Show、Log が呼び出されます。この例では、各処理が終わってから次へ進みます。',
  'Changed -= Show で画面表示の購読を解除します。解除には、登録したときと同じデリゲートを指定します。',
  'もう一度イベントを発生させると、記録処理だけに届きます。不要な通知先は解除し、温度計が呼び出せる処理の一覧から外します。',
];

export default {
  title,
  summary,
  mount(el, ctx) {
    return mountPlayer(el, ctx, {
      title, summary, steps: () => notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 380, summary);
        const center = width / 2;
        const gap = 16;
        const card = (width - 36 - gap) / 2;
        box(svg, 18, 18, width - 36, 72, ['温度計 / 発行側', step === 3 || step === 5 ? 'Changed?.Invoke()' : 'event Action? Changed'], 'accent');
        const show = step >= 1 && step < 4;
        const log = step >= 2;
        if (show) arrow(svg, center - 25, 90, 18 + card / 2, 172, step === 3 ? 'success' : 'reference');
        if (log) arrow(svg, center + 25, 90, width - 18 - card / 2, 172, step === 3 || step === 5 ? 'success' : 'reference');
        label(svg, center, 136, step === 4 ? 'Show を解除 (−=)' : step === 0 ? '購読先は空' : '登録した処理への参照', { align: 'middle' });
        box(svg, 18, 182, card, 94, ['画面表示', 'Show()', show ? '購読中' : '未購読'], show ? 'reference' : 'neutral');
        box(svg, 18 + card + gap, 182, card, 94, ['記録処理', 'Log()', log ? '購読中' : '未購読'], log ? 'reference' : 'neutral');
        box(svg, 18, 300, width - 36, 64, [step === 3 ? '呼び出し順  1. Show → 2. Log' : step === 5 ? '呼び出し先  Log のみ' : '次へで購読と発生を追う'], step === 3 || step === 5 ? 'success' : 'neutral');
      },
    });
  },
} satisfies VizModule;
