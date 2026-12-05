import type { VizModule } from '../index';
import { palette } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const examples = {
  bake: {
    title: '直接の光と跳ね返る光を分ける',
    notes: [
      '光から床へ直接届く光は、前回までの計算で求めます。箱の内側へは、その光が直接届かない場所があります。',
      '床や壁で跳ね返った光は、別の面へ届きます。この計算を、動かない物について再生前に済ませます。',
      '動かない面は画像に、空間の決めた点はライトプローブに、受け取った光を保存します。',
      '再生中は保存した光を読み、Mixedなら直接の光と影をその場で計算して加えます。',
    ],
  },
  uv: {
    title: '一つの物へ光の画像の一部を割り当てる',
    notes: [
      '光の画像は複数の物で共有します。メッシュの二組目のUVが、その物の面の中で読む場所を表します。',
      '幅と高さを0.5倍にすると、一枚の画像の四分の一の面積に収まります。',
      '横へ0.5だけずらし、右下の区画へ置きます。unity_LightmapSTは倍率とずらす量を一組で渡します。',
      '元のUVが(0.25,0.5)なら、変換後は(0.25×0.5＋0.5,0.5×0.5)＝(0.625,0.25)です。',
    ],
  },
  probes: {
    title: '動く物の近くに保存した光を使う',
    notes: [
      '動く球へ、床用の画像の一か所を貼り付けると、移動しても同じ光が付いてきます。空間へ光を保存する点を置きます。',
      '球の位置の周りにある点から光を混ぜ、面の向きに応じた光を求めます。点は明るい側と暗い側の両方へ置きます。',
      '長い物へ中央一点の光だけを使うと、明るい側と暗い側の違いがなくなります。',
      'LPPVは物を包む範囲に小さい点の並びを作り、面の位置ごとに光を読みます。長い物の途中でも明暗が変わります。',
    ],
  },
  meta: {
    title: '画面用とベイク用の描き方を分ける',
    notes: [
      '画面用のCustomLitは、カメラから見た色を求めます。焼くときには、材質が返す色と、自分から出す光を別に取り出します。',
      'Metaパスでは、面を光の画像用のUVへ広げます。画面の手前に見える面だけを集める処理とは、描く位置が違います。',
      '反射する色を求める回では、拡散の色へ、粗さに応じた光沢の寄与を足して返します。',
      '発光を求める回ではEmission MapとEmission Colorを掛けた値を返します。焼いた後、ほかの面に届く光へ含まれます。',
    ],
  },
};

export default {
  title: '保存した光を読む',
  summary: '再生前の光の計算と再生中の読み取りを、画像、空間の点、焼くための描画に分けて追います。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? props.kind as keyof typeof examples : 'bake';
    const example = examples[kind];
    return mountPlayer(el, ctx, {
      title: example.title, summary: example.notes.join(' '), steps: () => example.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 445, example.notes[step]!);
        const left = 16, span = width - 32, middle = width / 2;
        if (kind === 'uv') {
          const size = Math.min(span, 260), x = (width - size) / 2, y = 58;
          label(svg, middle, 23, '一枚の光の画像', { align: 'middle', bold: true });
          box(svg, x, y, size, size, [], 'neutral');
          const scale = step === 0 ? 1 : 0.5, offset = step >= 2 ? 0.5 : 0;
          box(svg, x + size * offset, y + size * (1 - scale), size * scale, size * scale,
            ['この物'], 'value');
          if (step === 3) {
            const dot = document.createElementNS(svg.namespaceURI, 'circle');
            for (const [key, value] of Object.entries({ cx: x + size * 0.625, cy: y + size * 0.75, r: 6, fill: palette.warning })) dot.setAttribute(key, String(value));
            svg.append(dot);
          }
          box(svg, left, 351, span, 69, step === 3
            ? ['元 (0.25, 0.5)', '変換後 (0.625, 0.25)']
            : [`倍率 ${scale}・横ずらし ${offset}`, '別の物の区画と重ねない'], 'reference');
          return;
        }
        if (kind === 'probes') {
          label(svg, middle, 24, '明るい側と暗い側の断面', { align: 'middle', size: 12, bold: true });
          box(svg, left, 57, span / 2 - 3, 216, [], 'heap');
          box(svg, middle + 3, 57, span / 2 - 3, 216, [], 'reference');
          label(svg, left + span / 4, 120, '明るい側', { align: 'middle', size: 12 });
          label(svg, middle + span / 4, 120, '暗い側', { align: 'middle', size: 12 });
          for (let y = 0; y < 2; y++) for (let x = 0; x < 4; x++) {
            const dot = document.createElementNS(svg.namespaceURI, 'circle');
            for (const [key, value] of Object.entries({ cx: left + span * (x + 0.5) / 4, cy: 90 + y * 145, r: 7, fill: x < 2 ? palette.heap : palette.reference })) dot.setAttribute(key, String(value));
            svg.append(dot);
          }
          if (step < 2) {
            const position = left + span * (step === 0 ? 0.3 : 0.65);
            box(svg, position - 22, 143, 44, 45, ['球'], 'value');
          } else {
            box(svg, left + 13, 150, span - 26, 37, ['長い物'], 'value');
            if (step === 3) for (let x = 0; x < 6; x++) {
              const position = left + 25 + (span - 50) * x / 5;
              arrow(svg, position, 205, position, 189, x < 3 ? 'heap' : 'reference');
            }
          }
          box(svg, left, 319, span, 91, step < 2
            ? ['周りの点から光を混ぜる', '面の向きも使う']
            : step === 2 ? ['中央一点で読むと', '全体が一か所の光になる']
            : ['LPPVは面の位置ごとに読む', '物の途中でも明暗が変わる'], 'accent');
          return;
        }
        if (kind === 'meta') {
          box(svg, left, 33, span, 60, ['同じ材質', '色・金属らしさ・粗さ・発光'], 'value');
          arrow(svg, middle, 97, middle, 130, 'value');
          box(svg, left, 139, span, 64, step === 0
            ? ['CustomLit', 'カメラから見た色を計算'] : ['Meta', '面を光の画像用UVへ広げる'], 'reference');
          arrow(svg, middle, 207, middle, 244, 'reference');
          box(svg, left, 253, span, 67, step < 3
            ? ['反射する色を返す', '拡散 + 光沢 × 粗さ × 0.5']
            : ['自分から出す光を返す', 'Emission Map × Emission Color'], 'heap');
          arrow(svg, middle, 324, middle, 358, 'heap');
          box(svg, left, 366, span, 52, [step === 0 ? '画面へ表示' : '光を焼く計算へ渡す'], 'accent');
          return;
        }
        box(svg, left, 24, span, 58, ['光源'], 'heap');
        arrow(svg, middle, 87, middle, 121, 'heap');
        box(svg, left, 130, span, 62, ['床や壁', step === 0 ? '直接の光を受ける' : '光が跳ね返って別の面へ届く'], 'value');
        arrow(svg, middle, 196, middle, 230, 'value');
        box(svg, left, 239, span, 69, step < 2
          ? ['再生前に計算する', '物と光の配置を決めておく']
          : ['光の画像 / 空間の点', '動かない面 / 動く物'], 'reference');
        arrow(svg, middle, 312, middle, 347, 'reference');
        box(svg, left, 356, span, 63, step === 3
          ? ['再生中に読む', '直接の光 + 保存した光']
          : ['次は保存先を決める'], 'accent');
      },
    });
  },
} satisfies VizModule;
