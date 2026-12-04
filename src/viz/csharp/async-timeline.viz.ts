import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { box, canvas, label } from '../_lib/svg';

const title = 'await と Task.WhenAll の時間軸';
const summary = '通信などの待ち時間を、順に待つ場合と Task.WhenAll でまとめて待つ場合で比べます。await で呼び出し元に戻り、待ちの後に続きへ進む様子も示します。';
const notes = [
  '通信やファイルの読み書きを I/O（入出力）と呼びます。ここでは A の I/O に 2 秒、B の I/O に 3 秒かかります。箱の長さは、待っている時間も含めた経過時間です。',
  'コードを順に実行する流れをスレッドと呼びます。同期呼び出しは、待ちが終わるまで呼び出し元のスレッドを止めます。未完了の処理を await すると、メソッドはいったん呼び出し元へ戻ります。待ちが終わると、await の続きから再開します。',
  'A を await してから B を開始すると、合計の待ち時間は 5 秒です。A と B を両方開始してから Task.WhenAll を await すると、待ちを重ねられ、この例では 3 秒でそろいます。',
  'WhenAll 側では 3 秒で A と B の両方が完了し、await の続きが再開します。await 自体が専用スレッドを増やすわけではなく、待っている間に呼び出し元が別の仕事を進められます。',
  '5 秒で、順に await する場合の B も完了します。await で待つ間は、そのスレッドで別の仕事を進められます。WhenAll は、先に始めた複数の処理がすべて終わるのを待ちます。',
];

export default {
  title, summary,
  mount(el, ctx) {
    return mountPlayer(el, ctx, {
      title, summary, steps: () => notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 580, summary);
        const chart = width - 32;
        const unit = chart / 5;
        const time = [0, 0, 2, 3, 5][step];
        label(svg, 16, 22, `現在 ${time} 秒 / I/O 待ちの概念図`, { bold: true });
        const sections = [
          ['同期で順に待つ', '呼び出し元は待機で停止', false],
          ['await してから次を開始', '待機中は呼び出し元へ戻る', false],
          ['両方開始 → await WhenAll', '待機中は呼び出し元へ戻る', true],
        ] as const;
        sections.forEach(([name, caller, parallel], row) => {
          const y = 52 + row * 166;
          label(svg, 16, y, name, { bold: true, size: 14 });
          label(svg, 16, y + 23, caller, { size: 13 });
          box(svg, 16, y + 36, unit * 2, 38, ['A / 2秒'], step > 0 ? 'accent' : 'neutral');
          box(svg, 16 + (parallel ? 0 : unit * 2), y + 80, unit * 3, 38, ['B / 3秒'], step >= (parallel ? 1 : 2) ? 'reference' : 'neutral');
          for (let tick = 0; tick <= 5; tick++) label(svg, 16 + unit * tick, y + 138, `${tick}秒`, { size: 12, align: tick === 5 ? 'end' : 'start' });
          if (step >= (parallel ? 3 : 4)) label(svg, width - 16, y + 158, '完了 ✓', { align: 'end', tone: 'success', size: 13 });
        });
        label(svg, 16, 570, '完了後に await の続きを再開', { size: 13 });
      },
    });
  },
} satisfies VizModule;
