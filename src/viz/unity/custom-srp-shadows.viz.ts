import type { VizModule } from '../index';
import { palette } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const examples = {
  atlas: {
    title: '二つの光の四段階を一枚へ詰める',
    notes: [
      '光が二つ、各光のカスケードが四つなので、使う区画は八つです。八区画を入れるため、一辺を四分割します。',
      '最初の光は区画0〜3です。同じ物も、近くを細かく見る区画と、広い範囲を見る区画へ別々に描きます。',
      '二番目の光の三番目のカスケードは、0から数えて1×4＋2＝6です。列は2、下から数える行は1です。',
      '区画6の中の座標(0.25,0.5)は、一枚全体では((2＋0.25)/4,(1＋0.5)/4)＝(0.5625,0.375)です。',
    ],
  },
  distance: {
    title: '40の手前で影を薄くする',
    notes: [
      '影の最大距離40、薄める割合0.1です。手前から36までは影の強さが1です。距離はカメラの前向きに測ります。',
      '距離38なら(1−38/40)/0.1＝0.5です。影の影響を半分まで減らします。',
      '距離40なら(1−40/40)/0.1＝0です。その先では、このリアルタイムの影を加えません。',
      '強さを1から0へ連続して変えるため、遠くの影が急に消える境目を和らげられます。',
    ],
  },
  compare: {
    title: '光から見た手前と奥を比べる',
    notes: [
      '上から光が届く横向きの断面です。地面と箱をカメラで見る前に、光の向きから距離だけを描きます。',
      '箱を通る列では、光から最初に当たる面は箱の上です。保存するのは、その列で最も手前の面までの距離です。',
      '箱の下の地面は、保存した面より奥です。そこへ届く直接の光を0へします。箱の隣の地面は、直接の光を受けます。',
      '保存した影の値が0で、Lightの影の強さが0.75なら、届く割合は1＋(0−1)×0.75＝0.25です。',
    ],
  },
  filter: {
    title: '深さを比べた結果を混ぜる',
    notes: [
      '影の境目です。濃いマスは比較結果0、明るいマスは比較結果1です。色の画像をぼかす前に、深さを一回ずつ比べます。',
      '2×2の比較結果が0、0、1、1で、重みが同じなら、届く割合は0.5です。境目に中間の明るさができます。',
      'PCF3は3×3へ範囲を広げ、中心を強く使います。Core RPの関数は、2×2を読む四回でこの範囲を扱います。',
      'PCF5は九回、PCF7は十六回で読みます。範囲を広げるほど境目はなだらかになり、読む仕事も増えます。',
    ],
  },
};

export default {
  title: '平行光の影を描く',
  summary: '光から見た距離、影の区画、遠くで薄める割合と影の境目を段階ごとに追います。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? props.kind as keyof typeof examples : 'compare';
    const example = examples[kind];
    return mountPlayer(el, ctx, {
      title: example.title, summary: example.notes.join(' '), steps: () => example.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 440, example.notes[step]!);
        const left = 16, span = width - 32, middle = width / 2;
        if (kind === 'atlas') {
          const size = Math.min(span, 256), cell = size / 4, x = (width - size) / 2;
          label(svg, middle, 22, '光2個 × 4段階 = 8区画', { align: 'middle', bold: true });
          for (let i = 0; i < 16; i++) {
            const active = step >= 2 ? i === 6 : step === 1 ? i < 4 : i < 8;
            box(svg, x + (i % 4) * cell, 56 + (3 - Math.floor(i / 4)) * cell,
              cell - 3, cell - 3, [i < 8 ? String(i) : '空'], active ? 'accent' : 'neutral');
          }
          box(svg, left, 336, span, 73, step === 3
            ? ['区画内 (0.25, 0.5)', '全体 (0.5625, 0.375)']
            : ['区画6は列2・行1', '番号は0から数える'], 'value');
          return;
        }
        if (kind === 'distance') {
          const distances = [36, 38, 40, 38], d = distances[step]!;
          const strength = Math.min(1, Math.max(0, (1 - d / 40) / 0.1));
          label(svg, middle, 20, '最大距離 40', { align: 'middle', size: 12, bold: true });
          label(svg, middle, 42, '薄める割合 0.1', { align: 'middle', size: 12 });
          box(svg, left, 75, span, 65, ['カメラの前からの距離', String(d)], 'reference');
          arrow(svg, middle, 145, middle, 181, 'reference');
          box(svg, left, 189, span, 73, ['(1 − 距離 / 40) / 0.1', `影の強さ ${strength.toFixed(1)}`], 'value');
          const bar = document.createElementNS(svg.namespaceURI, 'rect');
          for (const [key, value] of Object.entries({ x: left, y: 303, width: span * strength, height: 40, fill: palette.accent })) bar.setAttribute(key, String(value));
          svg.append(bar);
          label(svg, left, 368, '0 影を加えない', { size: 12 });
          label(svg, width - left, 401, '1 影をそのまま使う', { align: 'end', size: 12 });
          return;
        }
        if (kind === 'compare') {
          label(svg, middle, 25, '光の向きから見た距離の断面', { align: 'middle', size: 12, bold: true });
          const casterX = left + span * 0.2, openX = left + span * 0.8;
          arrow(svg, casterX, 62, casterX, 143, 'heap');
          arrow(svg, openX, 62, openX, 267, 'heap');
          box(svg, left + span * 0.06, 151, span * 0.38, 88, ['箱'], 'reference');
          box(svg, left, 278, span, 38, ['地面'], 'value');
          if (step >= 1) label(svg, left, 255, '箱の上を距離へ保存', { tone: 'reference', size: 12 });
          if (step >= 2) {
            label(svg, casterX, 345, '影 0', { align: 'middle', tone: 'warning' });
            label(svg, openX, 345, '光 1', { align: 'middle', tone: 'value' });
          }
          if (step === 3) box(svg, left, 373, span, 49, ['影の強さ 0.75', '届く割合 0.25'], 'accent');
          return;
        }
        label(svg, middle, 25, '各マスで深さを比べた結果', { align: 'middle', size: 12, bold: true });
        const cell = Math.min(span / 4, 62), start = (width - 4 * cell) / 2;
        for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
          const lit = x >= 2;
          box(svg, start + x * cell, 72 + y * cell, cell - 3, cell - 3, [lit ? '1' : '0'], lit ? 'value' : 'neutral');
        }
        box(svg, left, 348, span, 65, step === 0 ? ['左は影・右は光が届く']
          : step === 1 ? ['0、0、1、1の平均', '(0 + 0 + 1 + 1) / 4 = 0.5']
          : step === 2 ? ['PCF3は四回読む', '中心を強く・端を弱く']
          : ['PCF5は九回・PCF7は十六回', '広いほど読む仕事も増える'], 'accent');
      },
    });
  },
} satisfies VizModule;
