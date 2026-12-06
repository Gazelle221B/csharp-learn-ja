import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const lessons = {
  luma: {
    title: '明るさを保存する場所を選ぶ',
    notes: [
      '色RGB(0.25,0.25,0.25)の輝度は0.25です。平方根を取ると、FXAAで比べる明るさは0.5です。',
      'Keep Alphaがオフなら、色を仕上げるときに求めた0.5をαへ保存し、周りを調べるたびに読みます。',
      'Keep Alphaがオンなら、αの透明さを残し、緑の0.25を代わりに使います。赤と黒の境目などは見つけにくくなります。',
    ],
  },
  threshold: {
    title: '明るさの差が小さい場所を飛ばす',
    notes: [
      '中央0.5、上0.8、右0.6、下0.4、左0.5です。最大0.8から最小0.4を引き、差は0.4です。',
      '固定の境目0.0833と、最大0.8×相対の境目0.166で求めた0.1328を比べ、大きい0.1328を使います。',
      '差0.4は0.1328以上なので加工します。すべてが0.5なら差0なので、その画素は元の色を返します。',
    ],
  },
  subpixel: {
    title: '近くの平均と中央の差から混ぜる量を求める',
    notes: [
      '中央0.25、上0.75、下0.25、左右と斜めは0.5です。上下左右の重みは2、斜めは1で、合計12で割ると平均0.5です。',
      '平均との差は0.25です。中央と上下左右の最大0.75、最小0.25の差0.5で割ると0.5になります。',
      '0.5を滑らかにつなぐ式へ入れても0.5です。二乗して強さ0.75を掛け、混ぜる量は0.1875になります。',
    ],
  },
  direction: {
    title: '境目を横切る向きに色を混ぜる',
    notes: [
      '上の一列が0.8、中央と下の二列が0.2の3×3を調べます。横向きの境目が、中央のすぐ上にあります。',
      '横向きの判定値は2.4、縦向きの判定値は0です。横の境目なので、上下のどちらかへ読み取りをずらします。',
      '中央と上の差は0.6、中央と下の差は0です。差の大きい上へずらし、境目をまたぐ二色を混ぜます。',
    ],
  },
  edge: {
    title: '境目の両端までの距離を比べる',
    notes: [
      '横の境目に沿って両側を調べ、左の端まで2画素、右の端まで6画素とします。短い方は2画素です。',
      '混ぜる側かを明るさの差の符号で確認します。対象の側なら、0.5−2÷(2＋6)で量は0.25です。',
      '近くの平均からの量0.1875と比べ、大きい0.25を使います。境目を横切る方向へ0.25画素ずらします。',
    ],
  },
  quality: {
    title: '品質で端を探す歩幅を変える',
    notes: [
      'Lowでは最初の1画素の後、1.5、2、2画素ずつ進みます。片側に追加3回で、遠い場所まで粗く調べます。',
      'Mediumでは追加8回です。1.5、2、2、2、2、2、2、4画素の順で、長い境目まで探します。',
      'Highでは追加10回です。最初の追加4回は1画素ずつ進み、近くを細かく調べます。見つからなければ、どの品質もさらに8画素先と見積もります。',
    ],
  },
};

export default {
  title: 'FXAAが画素を選び色を混ぜるまで',
  summary: '3×3の明るさを読み、差、混ぜる量、境目の向き、端までの距離を段階ごとに調べます。',
  mount(el, ctx, props = {}) {
    const kind = String(props.kind ?? 'threshold');
    const lesson = lessons[kind as keyof typeof lessons] ?? lessons.threshold;
    return mountPlayer(el, ctx, {
      title: lesson.title,
      summary: lesson.notes.join(' '),
      steps: () => lesson.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 370, lesson.notes[step]!);
        if (kind === 'threshold' || kind === 'subpixel' || kind === 'direction') {
          const values = kind === 'direction'
            ? [0.8, 0.8, 0.8, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2]
            : kind === 'subpixel'
              ? [0.5, 0.75, 0.5, 0.5, 0.25, 0.5, 0.5, 0.25, 0.5]
              : [0.5, 0.8, 0.5, 0.5, 0.5, 0.6, 0.5, 0.4, 0.5];
          const size = Math.min((width - 24) / 3, 67);
          const left = (width - 3 * size) / 2;
          values.forEach((value, index) => {
            const x = index % 3;
            const y = Math.floor(index / 3);
            const detail = kind === 'subpixel' && step === 0 ? index === 4 ? '中央' : x === 1 || y === 1 ? '重み2' : '重み1' : '';
            box(svg, left + x * size, 17 + y * size, size - 3, size - 3, [String(value), detail].filter(Boolean), index === 4 ? 'accent' : value >= 0.6 ? 'value' : 'neutral');
          });
          if (kind === 'direction' && step > 0) arrow(svg, width / 2, 17 + 1.5 * size, width / 2, 17 + 0.7 * size, 'accent');
          const lines = kind === 'threshold'
            ? [['最大0.8 − 最小0.4', '差 0.4'], ['max(0.0833, 0.8×0.166)', '境目 0.1328'], ['0.4 ≥ 0.1328', 'この画素を加工する']][step]!
            : kind === 'subpixel'
              ? [['上下左右×2、斜め×1', '重みの合計12 / 平均0.5'], ['|0.5−0.25| ÷ 0.5', '差の割合 0.5'], ['0.5² × 0.75', '混ぜる量 0.1875']][step]!
              : [['上だけ明るい3 × 3', '中央の上に境目がある'], ['横の判定2.4 / 縦の判定0', '上下へずらす'], ['上との差0.6 / 下との差0', '差の大きい上を選ぶ']][step]!;
          box(svg, 10, 265, width - 20, 83, lines, 'success');
          return;
        }
        if (kind === 'edge') {
          const cell = (width - 24) / 9;
          for (let x = 0; x < 9; x++) {
            box(svg, 12 + x * cell, 48, cell - 2, 65, [], x < 2 || x > 7 ? 'neutral' : 'value');
            box(svg, 12 + x * cell, 117, cell - 2, 65, [], 'neutral');
          }
          const center = 12 + 2.5 * cell;
          label(svg, center, 211, '●', { align: 'middle', tone: 'accent', size: 22 });
          arrow(svg, center, 235, 12 + 0.5 * cell, 235, 'accent');
          arrow(svg, center, 235, 12 + 8.5 * cell, 235, 'accent');
          label(svg, width / 2, 20, '近い端2 / 遠い端6', { align: 'middle', bold: true });
          box(svg, 10, 279, width - 20, 69, step === 0 ? ['境目の両側を探す', '端まで2画素と6画素'] : step === 1 ? ['0.5 − 2 ÷ 8 = 0.25', '混ぜる側だけを対象にする'] : ['max(0.1875, 0.25) = 0.25', '上へ0.25画素ずらす'], 'success');
          return;
        }
        if (kind === 'quality') {
          const offsets = step === 0 ? [1, 2.5, 4.5, 6.5] : step === 1 ? [1, 2.5, 4.5, 6.5, 8.5, 10.5, 12.5, 14.5, 18.5] : [1, 2, 3, 4, 5, 6.5, 8.5, 10.5, 12.5, 14.5, 18.5];
          const x = (offset: number) => 15 + offset / 27 * (width - 30);
          arrow(svg, x(0), 116, x(27), 116);
          offsets.forEach((offset, index) => {
            const y = index % 2 ? 163 : 55;
            label(svg, x(offset), y, String(offset), { align: 'middle', size: 12, tone: 'accent' });
            arrow(svg, x(offset), y < 116 ? 74 : 143, x(offset), 116, 'accent');
          });
          box(svg, 10, 264, width - 20, 85, [`${['Low', 'Medium', 'High'][step]} / 追加${[3, 8, 10][step]}回`, '数字は中央からの画素数', '未発見ならさらに8先と見積もる'], 'success');
          return;
        }
        box(svg, 10, 18, width - 20, 75, ['RGB (0.25, 0.25, 0.25)', '輝度0.25 → 平方根0.5'], 'value');
        arrow(svg, width / 2, 104, width / 2, 133);
        box(svg, 10, 144, width - 20, 80, step === 2 ? ['Keep Alpha オン', 'αは透明さ / 緑0.25を読む'] : ['Keep Alpha オフ', 'αへ明るさ0.5を保存'], 'accent');
        box(svg, 10, 279, width - 20, 69, [step === 2 ? '透明なカメラの合成に使える' : '周囲を読むたびにαを使う', '先に色を仕上げてから調べる'], 'success');
      },
    });
  },
} satisfies VizModule;
