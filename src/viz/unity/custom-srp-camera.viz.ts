import type { VizModule } from '../index';
import { palette } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const examples = {
  culling: {
    title: 'カメラの範囲で描く物を選ぶ',
    notes: [
      '完成例の平行投影のカメラを上から見た模式図です。点線の内側が、画面へ映せる範囲です。',
      'Aはカメラの範囲に入ります。描く候補へ残します。',
      'Bも範囲に入ります。Aの陰に隠れるかどうかとは別に、まず候補へ残します。',
      'Cは範囲の外です。今回は描く候補から外します。これがカリングです。',
    ],
  },
  ordering: {
    title: '不透明、空、半透明を順に重ねる',
    notes: [
      'カメラから同じ方向へ、青い不透明な板、緑と赤の半透明な板を置いた断面です。まだ何も描いていません。',
      '最初に不透明な板を描き、距離も記録します。同じ場所に重なる不透明な物は、手前側が残ります。',
      '次は空です。まだ物の距離を記録していない画素へ空を描きます。青い板は残ります。',
      '半透明は奥から手前へ重ねます。まず青 (0, 0, 1) にアルファ0.5の緑を重ねると、画素は (0, 0.5, 0.5) になります。',
      '続けてアルファ0.5の赤を重ねます。赤を半分、緑を重ねた後の色を半分ずつ足すと、画素は (0.5, 0.25, 0.25) になります。',
    ],
  },
  clearing: {
    title: '重ねるカメラで何を消すか',
    notes: [
      '一台目のカメラが、青い背景と緑の物を描き終えました。色と、その画素で一番近い物の距離が残っています。',
      '二台目が背景色と距離を消すと、一台目の絵を塗り直します。赤い物を描く前の色は、二台目の背景色です。',
      '二台目が距離だけを消すと、一台目の色を残せます。二台目の赤い物を描いた画素だけが変わります。',
      '何も消さない設定では、色に加えて距離も残ります。一台目の距離より奥の物は、距離の検査で描かれないことがあります。',
    ],
  },
};

function path(svg: SVGSVGElement, d: string, color: string, dashed = false) {
  const node = document.createElementNS(svg.namespaceURI, 'path');
  node.setAttribute('d', d);
  node.setAttribute('fill', 'none');
  node.setAttribute('stroke', color);
  node.setAttribute('stroke-width', '2');
  if (dashed) node.setAttribute('stroke-dasharray', '6 5');
  svg.append(node);
}

export default {
  title: 'カメラが選ぶ物と描く順番',
  summary: '上から見たカメラの範囲と、横から見た板の重なりを段階ごとに確かめます。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? props.kind as keyof typeof examples : 'culling';
    const example = examples[kind];
    return mountPlayer(el, ctx, {
      title: example.title, summary: example.notes.join(' '), steps: () => example.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 410, example.notes[step]!);
        const middle = width / 2, left = 18, span = width - 36;
        if (kind === 'clearing') {
          label(svg, middle, 22, ['一台目を描き終えた所', '色と距離を消す', '距離だけを消す', '色も距離も残す'][step]!, { align: 'middle', bold: true });
          const screen = document.createElementNS(svg.namespaceURI, 'rect');
          screen.setAttribute('x', String(left));
          screen.setAttribute('y', '61');
          screen.setAttribute('width', String(span));
          screen.setAttribute('height', '175');
          screen.setAttribute('rx', '8');
          screen.setAttribute('fill', step === 1 ? '#434857' : '#76a8d2');
          svg.append(screen);
          if (step !== 1) {
            const green = document.createElementNS(svg.namespaceURI, 'rect');
            green.setAttribute('x', String(left + span * 0.19));
            green.setAttribute('y', '111');
            green.setAttribute('width', String(span * 0.4));
            green.setAttribute('height', '83');
            green.setAttribute('fill', '#28783f');
            svg.append(green);
          }
          if (step === 1 || step === 2) {
            const red = document.createElementNS(svg.namespaceURI, 'circle');
            red.setAttribute('cx', String(left + span * 0.54));
            red.setAttribute('cy', '153');
            red.setAttribute('r', '32');
            red.setAttribute('fill', '#cc4940');
            svg.append(red);
          }
          label(svg, middle, 264, step === 1 ? '一台目の色は消える' : step === 2 ? '緑の上へ赤を重ねる' : step === 3 ? '奥の赤は緑に隠れる例' : '青い背景と緑の物', { align: 'middle', bold: true });
          box(svg, left, 300, span, 76, step === 1 ? ['色　消す', '距離　消す'] : step === 2 ? ['色　引き継ぐ', '距離　消す'] : ['色　引き継ぐ', '距離　引き継ぐ'], step === 2 ? 'accent' : 'reference');
          return;
        }
        if (kind === 'culling') {
          label(svg, middle, 21, '上から見る', { align: 'middle', bold: true });
          const near = 102, far = 305;
          path(svg, `M ${middle-span*0.34} ${far} V ${near} H ${middle+span*0.34} V ${far} Z`, palette.reference, true);
          box(svg, middle - 29, far + 14, 58, 40, ['カメラ'], 'reference');
          const objects = [
            { name: 'A', x: middle - span * 0.16, y: 171, tone: 'value' as const },
            { name: 'B', x: middle + span * 0.12, y: 126, tone: 'value' as const },
            { name: 'C', x: middle + span * 0.39, y: 208, tone: 'warning' as const },
          ];
          objects.forEach((object, index) => {
            box(svg, object.x - 17, object.y - 20, 34, 40, [object.name], step === index + 1 ? object.tone : 'neutral');
            if (step > index) label(svg, object.x, object.y + 35, index === 2 ? '外す' : '残す', { align: 'middle', size: 12, tone: object.tone });
          });
          label(svg, middle, 59, '点線の内側が映せる範囲', { align: 'middle', size: 12 });
          label(svg, middle, 386, step === 3 ? '候補は A と B' : '物を囲む範囲で判定する', { align: 'middle', bold: true });
          return;
        }
        label(svg, middle, 21, '板の重なりを横から見る', { align: 'middle', bold: true });
        box(svg, left, 72, 52, 43, ['カメラ'], 'neutral');
        arrow(svg, left + 58, 93, width - 20, 93, 'neutral');
        label(svg, left + 72, 65, '奥へ', { size: 12 });
        const positions = [0.31, 0.59, 0.87];
        const names = ['赤', '緑', '青'];
        const colors = ['#ff0000', '#00ff00', '#0000ff'];
        for (let i = 0; i < positions.length; i++) {
          const x = left + span * positions[i]!;
          const rect = document.createElementNS(svg.namespaceURI, 'rect');
          rect.setAttribute('x', String(x - 6));
          rect.setAttribute('y', '126');
          rect.setAttribute('width', '12');
          rect.setAttribute('height', '80');
          rect.setAttribute('fill', colors[i]!);
          rect.setAttribute('fill-opacity', i === 2 ? '1' : '0.5');
          svg.append(rect);
          label(svg, x, 226, names[i]!, { align: 'middle' });
          label(svg, x, 249, i === 2 ? '不透明' : 'α 0.5', { align: 'middle', size: 12 });
        }
        const fill = ['#263247', '#0000ff', '#0000ff', '#008080', '#804040'][step]!;
        const screen = document.createElementNS(svg.namespaceURI, 'rect');
        screen.setAttribute('x', String(left));
        screen.setAttribute('y', '287');
        screen.setAttribute('width', String(span));
        screen.setAttribute('height', '60');
        screen.setAttribute('rx', '8');
        screen.setAttribute('fill', fill);
        svg.append(screen);
        const screenLabel = label(svg, middle, 318, ['未描画', '青い板', '青い板はそのまま', '(0, 0.5, 0.5)', '(0.5, 0.25, 0.25)'][step]!, { align: 'middle', bold: true });
        screenLabel.setAttribute('fill', '#fff');
        label(svg, middle, 380, ['まず、距離のある板を用意', '1　不透明な物', '2　空', '3　奥の緑を重ねる', '4　手前の赤を重ねる'][step]!, { align: 'middle', bold: true });
      },
    });
  },
} satisfies VizModule;
