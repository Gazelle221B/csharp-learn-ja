import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const lessons = {
  viewport: {
    title: '二台の画像を画面の左右へ置く',
    notes: [
      '出力を800×450画素とします。左カメラのrectは(0,0,0.5,1)で、幅400画素の画像を作ります。',
      '右カメラのrectは(0.5,0,0.5,1)です。同じ幅400画素の画像を別に作り、右半分へ置きます。',
      '出力の左半分を残し、右半分だけを書きます。画像の加工もカメラごとに済ませるので、左の画像へ右の色調整が重なりません。',
    ],
  },
  blend: {
    title: '透けるカメラの一画素を計算する',
    notes: [
      '下の画像はRGB(0,0,1)の青です。上の赤は透明度の値が0.5で、乗算済みのRGB(0.5,0,0)を持ちます。',
      'OneとOneMinusSrcAlphaを選ぶと、上を1倍、下を1−0.5で0.5倍します。',
      '結果は(0.5,0,0)＋(0,0,0.5)でRGB(0.5,0,0.5)です。最初のカメラではOneとZeroを使って全体を確定します。',
    ],
  },
  layers: {
    title: '同じ桁に印がある物だけを描く',
    notes: [
      '二つの描画用の印を下二桁で表します。カメラは01、物Aは01、物Bは10、物Cは11です。',
      '同じ桁が両方とも1なら残ります。01 & 01は01、01 & 10は00、01 & 11は01です。',
      'AとCを描き、Bは描く一覧へ入れません。これはカメラの色に映る物の選択です。影を落とす物は光の印で別に選びます。',
    ],
  },
  lights: {
    title: '同じ物を二台で別の光にする',
    notes: [
      '物は11で、赤い光は01、青い光は10とします。物とどちらの光にも共通の印があるので、通常は両方が届きます。',
      '左カメラは01、Mask Lightsを有効にします。赤い光だけが一覧へ残り、物には赤が届きます。',
      '右カメラは10、Mask Lightsを有効にします。青い光だけが残ります。保存済みのライトマップの色は、この選択で変更しません。',
    ],
  },
  texture: {
    title: '別のカメラを小さなモニターへ渡す',
    notes: [
      '撮影カメラは200×100画素のRender Textureを出力先にします。先にその画像を完成させます。',
      'メインカメラはそのRender Textureを貼った板を描きます。板から読むのは、撮影カメラが完成させた200×100画素です。',
      'メインカメラの色調整は、板も含む画面全体へ一度掛かります。撮影側の調整を使うかは、そのカメラのOverride Post FXで選べます。',
    ],
  },
};

export default {
  title: '複数のカメラの出力と選択を追う',
  summary: '画面の左右への配置、乗算済みの色の合成、描画用の印、カメラ別の光、画像を貼る順を追います。',
  mount(el, ctx, props = {}) {
    const kind = String(props.kind ?? 'viewport');
    const lesson = lessons[kind as keyof typeof lessons] ?? lessons.viewport;
    return mountPlayer(el, ctx, {
      title: lesson.title,
      summary: lesson.notes.join(' '),
      steps: () => lesson.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 360, lesson.notes[step]!);
        if (kind === 'viewport') {
          const half = (width - 32) / 2;
          box(svg, 10, 26, half, 98, ['左の画像', '400 × 450'], 'value');
          box(svg, 22 + half, 26, half, 98, ['右の画像', '400 × 450'], step > 0 ? 'accent' : 'neutral');
          arrow(svg, half / 2 + 10, 134, half / 2 + 10, 179);
          if (step > 0) arrow(svg, half * 1.5 + 22, 134, half * 1.5 + 22, 179);
          box(svg, 10, 188, width - 20, 119, [], 'neutral');
          box(svg, 16, 194, (width - 32) / 2, 107, ['x = 0', '左を保持'], 'value');
          box(svg, width / 2, 194, (width - 32) / 2, 107, ['x = 400', step > 0 ? '右を配置' : 'まだ描かない'], step > 0 ? 'accent' : 'neutral');
          label(svg, width / 2, 335, '出力 800 × 450画素', { align: 'middle' });
          return;
        }
        if (kind === 'layers') {
          const span = (width - 32) / 3;
          box(svg, 10, 18, width - 20, 59, ['カメラ 01', '両方が1の桁を探す'], 'accent');
          ['A  01', 'B  10', 'C  11'].forEach((name, i) => {
            const x = 10 + i * (span + 6);
            box(svg, x, 112, span, 64, [name], 'value');
            box(svg, x, 212, span, 64, step === 0 ? ['未判定'] : [i === 1 ? '00' : '01', step === 2 ? i === 1 ? '外す' : '描く' : '共通の桁'], step > 0 && i !== 1 ? 'success' : 'neutral');
          });
          label(svg, width / 2, 325, '01 & 10 = 00 → 共通の印なし', { align: 'middle', size: 13 });
          return;
        }
        if (kind === 'blend') {
          box(svg, 10, 20, width - 20, 66, ['上の赤 α = 0.5', 'RGB (0.5, 0, 0)'], 'accent');
          box(svg, 10, 119, width - 20, 66, ['下の青', step === 0 ? 'RGB (0, 0, 1)' : '0.5倍 → (0, 0, 0.5)'], 'value');
          box(svg, 10, 239, width - 20, 87, step === 2
            ? ['合成 RGB (0.5, 0, 0.5)', '上＋下×(1−上のα)']
            : ['上の倍率 One = 1', '下の倍率 OneMinusSrcAlpha'], 'success');
          return;
        }
        if (kind === 'lights') {
          const half = (width - 32) / 2;
          box(svg, 10, 25, half, 65, ['赤い光 01'], 'accent');
          box(svg, 22 + half, 25, half, 65, ['青い光 10'], 'value');
          box(svg, 10, 132, width - 20, 70, ['物の印 11', 'どちらの光も受け取れる'], 'neutral');
          box(svg, 10, 258, width - 20, 70, step === 0
            ? ['Mask Lightsなし', 'カメラ側では光を絞らない']
            : step === 1 ? ['左カメラ 01', '赤い光を使う'] : ['右カメラ 10', '青い光を使う'], 'success');
          return;
        }
        box(svg, 10, 20, width - 20, 70, ['撮影カメラ', '出力はRender Texture'], 'accent');
        arrow(svg, width / 2, 100, width / 2, 125);
        box(svg, 10, 136, width - 20, 70, ['200 × 100画素', step > 0 ? '板の材質から読む' : '先に完成させる'], 'value');
        arrow(svg, width / 2, 216, width / 2, 241);
        box(svg, 10, 252, width - 20, 70, ['メインカメラ', step === 2 ? '板も含めて画像を加工' : '画像を貼った板を描く'], 'success');
      },
    });
  },
} satisfies VizModule;
