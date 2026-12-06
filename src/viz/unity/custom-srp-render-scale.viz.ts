import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const lessons = {
  area: {
    title: '縦と横の倍率から画素の数を求める',
    notes: [
      '表示は800×400です。倍率1なら途中の画像も800×400で、32万画素を描きます。',
      '倍率0.5なら400×200です。縦も横も半分になり、8万画素、元の4分の1を描きます。',
      '倍率2なら1600×800です。128万画素、元の4倍を描いてから800×400へ縮めます。',
    ],
  },
  camera: {
    title: '全体の倍率とカメラの倍率を合わせる',
    notes: [
      '全体を0.75、カメラを0.5にします。Inheritでは全体の0.75をそのまま使います。',
      'Multiplyでは0.75×0.5で0.375です。800×400なら300×150を描きます。',
      'Overrideではカメラの0.5を使い、400×200を描きます。掛けた結果も最後に0.1〜2へ収めます。',
    ],
  },
  texel: {
    title: '一画素ぶんのUVを画像の大きさから求める',
    notes: [
      '横800画素の画像では、UVの横幅1を800で割ります。隣へ進む幅は0.00125です。',
      '倍率0.5では途中の画像の横幅は400です。隣へ進む幅は1÷400で0.0025です。',
      '同じ0.0025でも、表示画像では二画素ぶんです。粒と背景の読み取りには、途中の画像の大きさを渡します。',
    ],
  },
  order: {
    title: '明るい色を仕上げてから大きさを変える',
    notes: [
      '左右のHDRの値を0と10にします。間を先に混ぜると5になり、まだ1を超えています。',
      'Reinhardで先に仕上げると、0は0、10は10÷11で約0.909になります。',
      '仕上げた二つの色の中央は約0.455です。先に平均した5を仕上げた約0.833とは違います。',
    ],
  },
  interpolation: {
    title: '近くの色を混ぜて表示する一画素を作る',
    notes: [
      '2×2の色を、左上0、右上1、左下0、右下1とします。横の位置は0.25、縦は0.5です。',
      '左右を0.75対0.25で混ぜると、上も下も0.25です。上下の中間も0.25になります。',
      'Bicubicは周囲4×4の色まで使います。UpOnlyでは小さい画像を広げるときに、この広い範囲を使います。',
    ],
  },
  bloom: {
    title: '光のにじみを始める画像を選ぶ',
    notes: [
      '表示800×400、倍率0.5なら、途中の画像は400×200です。通常のにじみの最初の段は200×100です。',
      'Ignore Render Scaleをオンにすると、表示の半分の400×200から始めます。倍率を変えても開始サイズをそろえられます。',
      'どちらも最後は途中の400×200へ合わせて合成します。その後、色を仕上げて表示800×400へ戻します。',
    ],
  },
};

export default {
  title: '描画倍率と画像の大きさを追う',
  summary: '画素数、カメラ別の倍率、一画素の幅、色を仕上げる順、補間、にじみの開始サイズを具体的な数で追います。',
  mount(el, ctx, props = {}) {
    const kind = String(props.kind ?? 'area');
    const lesson = lessons[kind as keyof typeof lessons] ?? lessons.area;
    return mountPlayer(el, ctx, {
      title: lesson.title,
      summary: lesson.notes.join(' '),
      steps: () => lesson.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 370, lesson.notes[step]!);
        if (kind === 'area') {
          const columns = [8, 4, 16][step]!;
          const rows = columns / 2;
          const cell = Math.min((width - 24) / columns, 200 / rows);
          const left = (width - columns * cell) / 2;
          for (let y = 0; y < rows; y++) {
            for (let x = 0; x < columns; x++) {
              box(svg, left + x * cell, 40 + y * cell, cell - 2, cell - 2, [], x >= y * 2 ? 'value' : 'neutral');
            }
          }
          label(svg, width / 2, 20, `倍率 ${[1, 0.5, 2][step]}`, { align: 'middle', bold: true });
          box(svg, 10, 270, width - 20, 78, [["800 × 400", "320,000画素"], ["400 × 200", "80,000画素 / 4分の1"], ["1600 × 800", "1,280,000画素 / 4倍"]][step]!, 'success');
          return;
        }
        if (kind === 'camera') {
          const mode = ['Inherit', 'Multiply', 'Override'][step]!;
          box(svg, 10, 20, width - 20, 65, ['全体 0.75 / カメラ 0.5'], 'value');
          arrow(svg, width / 2, 95, width / 2, 125);
          box(svg, 10, 135, width - 20, 75, [mode, ['全体を受け取る', '二つを掛ける', 'カメラで置き換える'][step]!], 'accent');
          arrow(svg, width / 2, 220, width / 2, 250);
          box(svg, 10, 260, width - 20, 85, [['倍率0.75', '600 × 300'], ['倍率0.375', '300 × 150'], ['倍率0.5', '400 × 200']][step]!, 'success');
          return;
        }
        if (kind === 'texel') {
          const columns = step === 0 ? 8 : 4;
          const cell = (width - 24) / columns;
          for (let x = 0; x < columns; x++) box(svg, 12 + x * cell, 60, cell - 2, 90, [], x === 1 ? 'accent' : 'neutral');
          arrow(svg, 12 + cell / 2, 183, 12 + 1.5 * cell, 183, 'accent');
          label(svg, width / 2, 220, step === 0 ? '1 ÷ 800 = 0.00125' : '1 ÷ 400 = 0.0025', { align: 'middle', bold: true });
          box(svg, 10, 278, width - 20, 66, [step === 0 ? '表示も途中も800画素' : step === 1 ? '途中の画像は400画素' : '途中の一画素 = 表示の二画素'], 'success');
          return;
        }
        if (kind === 'interpolation') {
          const cell = Math.min((width - 40) / 2, 85);
          const left = (width - cell * 2) / 2;
          for (let y = 0; y < 2; y++) {
            for (let x = 0; x < 2; x++) box(svg, left + x * cell, 25 + y * cell, cell - 3, cell - 3, [String(x)], x ? 'value' : 'neutral');
          }
          label(svg, left + cell * 0.75, 25 + cell, '●', { tone: 'accent', size: 22, align: 'middle' });
          box(svg, 10, 248, width - 20, 99, step === 2 ? ['Bilinearは2 × 2', 'Bicubicは周囲4 × 4', 'UpOnlyは拡大時だけ'] : ['横0.25 / 縦0.5', step === 0 ? '左を0.75、右を0.25使う' : '0×0.75＋1×0.25 = 0.25'], 'success');
          return;
        }
        const rows = kind === 'bloom'
          ? [['表示 800 × 400', '途中 400 × 200'], ['通常 200 × 100', '無視する場合 400 × 200'], ['最後のにじみ 400 × 200', '表示は800 × 400へ']]
          : [['HDRの二画素', '0 と 10'], ['先にReinhardで仕上げる', '0 と 約0.909'], ['仕上げた色の中央', '約0.455']];
        rows.forEach((lines, index) => {
          box(svg, 10, 20 + index * 115, width - 20, 82, lines, index === step ? 'accent' : 'neutral');
          if (index < 2) arrow(svg, width / 2, 108 + index * 115, width / 2, 128 + index * 115);
        });
      },
    });
  },
} satisfies VizModule;
