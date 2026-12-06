import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const lessons = {
  color: {
    title: '一粒の色と透明さを掛け合わせる',
    notes: [
      '画像から読んだRGBAを(1,1,1,0.8)、材質の色を(1,0.5,0.25,1)とします。',
      '粒が頂点へ渡す色は(0.5,1,1,0.5)です。同じ名前の成分どうしを掛けます。',
      '最終的な地の色は(0.5,0.5,0.25,0.4)です。頂点のαが半分なので、画像のα0.8も0.4になります。',
    ],
  },
  flipbook: {
    title: '二枚のコマを少しずつ混ぜる',
    notes: [
      '画像の左のコマAと右のコマBを、それぞれのUVから読みます。Aは赤(1,0,0)、Bは青(0,0,1)です。',
      '混ぜる割合を0.25にすると、Aを0.75、Bを0.25使います。出力はRGB(0.75,0,0.25)です。',
      '割合0.5ならRGB(0.5,0,0.5)、割合1なら青になります。コマ番号を突然切り替える間にも、中間の見た目を作れます。',
    ],
  },
  near: {
    title: 'カメラへ近づいた粒を薄くする',
    notes: [
      'Near Fade Distanceを1、Rangeを1とします。カメラの面から距離1までの粒は消えます。',
      '粒までの距離が1.5なら、(1.5−1)÷1は0.5です。元のαへ0.5を掛けます。',
      '距離2なら倍率1です。それより遠い場合も倍率を1へ収め、元の透明さを保ちます。',
    ],
  },
  soft: {
    title: '壁までのすき間で粒を薄くする',
    notes: [
      'カメラから壁までの距離は5です。Soft Particles Distanceは0、Rangeは1とします。',
      '粒まで4.75なら、壁とのすき間は5−4.75で0.25です。αへ0.25を掛けて、交わる所へ近づくほど薄くします。',
      '粒まで4なら倍率1、壁と同じ5なら倍率0です。半透明な粒自身は、壁までの距離を書き換えません。',
    ],
  },
  depth: {
    title: '深度の数を同じ距離の単位へ直す',
    notes: [
      '平行投影でNearを1、Farを11とします。前後を通常の向きへ直した深度0.4は、カメラから5の距離です。',
      '計算は1＋(11−1)×0.4で5です。逆向きの深度を使う機器では、生の0.6を先に1−0.6で0.4へ戻します。',
      '遠近の付く投影では目盛りの間隔が違います。NearとFarを使って距離へ戻し、どちらも粒と壁を同じ単位で比べます。',
    ],
  },
  distortion: {
    title: '粒の向こうの画像をずらして読む',
    notes: [
      '背景を読むUVは(0.5,0.5)です。画像の傾きから復元した向きを(0.4,0)、Strengthを0.1、αを0.5とします。',
      'ずれは(0.4,0)×0.1×0.5で(0.02,0)です。背景をUV(0.52,0.5)から読みます。',
      'Distortion Blendを0.1にすると、粒の色の割合は0.5−0.1で0.4です。ずらした背景を0.6、粒の色を0.4混ぜます。',
    ],
  },
};

export default {
  title: '粒の色、距離、背景のずれを数で追う',
  summary: '一粒のRGBA、コマ間の混色、カメラと壁までの距離、深度の変換、ゆがみのUVを段階ごとに追います。',
  mount(el, ctx, props = {}) {
    const kind = String(props.kind ?? 'soft');
    const lesson = lessons[kind as keyof typeof lessons] ?? lessons.soft;
    return mountPlayer(el, ctx, {
      title: lesson.title,
      summary: lesson.notes.join(' '),
      steps: () => lesson.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 360, lesson.notes[step]!);
        if (kind === 'near' || kind === 'soft') {
          const x = (distance: number) => 25 + (width - 50) * distance / 5;
          const distance = kind === 'near' ? [1, 1.5, 2][step]! : [4, 4.75, 5][step]!;
          arrow(svg, x(0), 120, x(5), 120, 'reference');
          box(svg, 10, 30, 82, 56, ['カメラ', '距離 0'], 'neutral');
          const particleX = Math.min(width - 65, Math.max(65, x(distance)));
          box(svg, particleX - 51, 150, 102, 62, ['粒', `距離 ${distance}`], 'accent');
          if (kind === 'soft') box(svg, width - 94, 30, 84, 56, ['壁', '距離 5'], 'value');
          label(svg, width / 2, 244, kind === 'near' ? '消える距離1 / 薄くする幅1' : '壁との差を幅1で割る', { align: 'middle' });
          box(svg, 10, 282, width - 20, 57, [`αに掛ける倍率 ${kind === 'near' ? [0, 0.5, 1][step] : [1, 0.25, 0][step]}`], 'success');
          return;
        }
        if (kind === 'flipbook') {
          const half = (width - 32) / 2;
          box(svg, 10, 24, half, 97, ['コマA', '赤 (1,0,0)'], 'value');
          box(svg, 22 + half, 24, half, 97, ['コマB', '青 (0,0,1)'], 'accent');
          box(svg, 10, 163, width - 20, 65, [['割合 0', 'Aだけを使う'], ['割合 0.25', 'A×0.75＋B×0.25'], ['割合 0.5 → 1', 'AとBの間を進む']][step]!, 'neutral');
          box(svg, 10, 274, width - 20, 64, [`RGB ${['(1,0,0)', '(0.75,0,0.25)', '(0.5,0,0.5) → (0,0,1)'][step]}`], 'success');
          return;
        }
        if (kind === 'distortion') {
          const columns = 5;
          const cell = (width - 20) / columns;
          for (let i = 0; i < columns; i++) box(svg, 10 + i * cell, 25, cell - 3, 89, [String(i)], i % 2 ? 'value' : 'neutral');
          const from = width / 2;
          const to = step === 0 ? from : from + (width - 20) * 0.02;
          arrow(svg, from, 196, to, 124, 'accent');
          label(svg, width / 2, 222, step === 0 ? '元のUV (0.5, 0.5)' : '読むUV (0.52, 0.5)', { align: 'middle' });
          box(svg, 10, 277, width - 20, 61, step === 2
            ? ['背景×0.6＋粒×0.4', 'この背景には半透明の粒は入らない']
            : ['ずれ (0.4,0)×0.1×0.5', '横へ0.02だけずらす'], 'success');
          return;
        }
        if (kind === 'depth') {
          box(svg, 10, 25, width - 20, 67, ['平行投影 Near 1 / Far 11', step === 0 ? '通常向きの深度 0.4' : '逆向きの生の深度 0.6'], 'value');
          arrow(svg, width / 2, 102, width / 2, 132);
          box(svg, 10, 142, width - 20, 67, [step === 0 ? '1＋10×0.4 = 5' : '1−0.6 = 0.4 → 距離5'], 'accent');
          box(svg, 10, 270, width - 20, 67, step === 2
            ? ['遠近の付く投影', 'NearとFarから距離へ戻す']
            : ['粒も壁も距離へそろえる', '同じ単位へ直してから引く'], 'success');
          return;
        }
        box(svg, 10, 20, width - 20, 63, ['画像のRGBA', '(1, 1, 1, 0.8)'], 'neutral');
        box(svg, 10, 115, width - 20, 83, ['材質 (1,0.5,0.25,1)', '× 粒の頂点色', '(0.5,1,1,0.5)'], 'value');
        box(svg, 10, 267, width - 20, 68, step === 2
          ? ['地の色 (0.5,0.5,0.25,0.4)', 'αも成分どうしで掛ける']
          : ['Vertex Colorsを有効にする', '粒ごとの色がシェーダーへ届く'], 'success');
      },
    });
  },
} satisfies VizModule;
