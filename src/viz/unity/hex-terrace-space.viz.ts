import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const examples = {
  profile: {
    title: '横は五等分、高さは二歩ごと',
    notes: [
      '点A=(0,0,0)と点B=(5,5,0)を結びます。高さの番号0から1への差は、実際のYでは5です。図は横から見ています。',
      '横は一歩ごとに1ずつ進みます。高さは整数の割り算 (step+1)/2 を使うので、1/3、1/3、2/3、2/3、1となる割合を、高さ5に掛けます。',
      '一歩目は(1,1.667)、二歩目は(2,1.667)です。同じ高さの二点を結ぶと、幅1の平らな踊り場ができます。',
      '三歩目(3,3.333)と四歩目(4,3.333)にも踊り場ができます。最後に(5,5)へ着き、二つの踊り場と三つの斜面ができます。',
    ],
  },
  edges: {
    title: '高さの番号の差で橋を選ぶ',
    notes: [
      '高さの番号が0と0なら差は0です。同じY=0に四角い橋を一枚置きます。これがFlatです。',
      '番号が0と1なら差は1です。Y=0から5へ五枚の四角形で渡します。これがSlopeです。',
      '番号が0と2なら差は2です。Y=0から10へ一枚の四角形で渡します。これがCliffです。',
      '番号が2と1でも差の大きさは1です。下る向きでもSlopeになり、踊り場が付きます。',
    ],
  },
  corner: {
    title: '三つの高さを一つの角でつなぐ',
    notes: [
      '高さの番号がA=0、B=1、C=1の角です。低いAから見てABとACはどちらも一段差です。図は角を斜め上から拡大しています。',
      'AからB、AからCへ同じ歩数で進めます。一枚目は三角形、その後は四角形で、両側の踊り場をつなげます。',
      'Cを番号2にすると、ACは崖になります。ACの半分 b=1/(2−0)=0.5 に境界点Dを置きます。',
      'ABの五つの区間をDへ集め、BCの五つの区間もDへ集めます。崖の途中の同じ点を使うので、角が埋まります。',
    ],
  },
};

function polygon(svg: SVGSVGElement, points: number[][], tone: Tone, opacity = 0.16) {
  const node = document.createElementNS(svg.namespaceURI, 'polygon');
  node.setAttribute('points', points.map(point => point.join(',')).join(' '));
  node.setAttribute('fill', `color-mix(in srgb, ${palette[tone]} ${opacity * 100}%, var(--viz-surface))`);
  node.setAttribute('stroke', palette[tone]);
  node.setAttribute('stroke-width', '1.6');
  svg.append(node);
}

function point(svg: SVGSVGElement, x: number, y: number, tone: Tone = 'value') {
  const node = document.createElementNS(svg.namespaceURI, 'circle');
  node.setAttribute('cx', String(x)); node.setAttribute('cy', String(y));
  node.setAttribute('r', '4'); node.setAttribute('fill', palette[tone]);
  svg.append(node);
}

function terrace(a: number[], b: number[], step: number) {
  const horizontal = step / 5;
  const vertical = Math.floor((step + 1) / 2) / 3;
  return [a[0]! + (b[0]! - a[0]!) * horizontal,
    a[1]! + (b[1]! - a[1]!) * vertical,
    a[2]! + (b[2]! - a[2]!) * horizontal];
}

export default {
  title: '高さと踊り場をつなぐ',
  summary: '高さ一段5、踊り場2か所、五つの区間を使い、横と高さの進み方や三セルの角の埋め方を追います。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? props.kind as keyof typeof examples : 'profile';
    const example = examples[kind];
    return mountPlayer(el, ctx, {
      title: example.title, summary: example.notes.join(' '), steps: () => example.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 440, example.notes[step]!);
        const middle = width / 2;
        if (kind === 'corner') {
          const scale = Math.min((width - 48) / 8, 46);
          const project = (position: number[]) => [middle + (position[0]! - position[2]!) * scale * 0.6,
            275 - position[1]! * 15 - (position[0]! + position[2]!) * 8];
          const a = [0, 0, 0], b = [0, 5, 5], c = [5, step < 2 ? 5 : 10, 0];
          polygon(svg, [a, b, c].map(project), 'neutral');
          if (step === 1) {
            for (let index = 1; index <= 5; index++) {
              polygon(svg, index === 1
                ? [a, terrace(a, b, index), terrace(a, c, index)].map(project)
                : [terrace(a, b, index - 1), terrace(a, b, index), terrace(a, c, index), terrace(a, c, index - 1)].map(project),
              index % 2 ? 'reference' : 'value', 0.25);
            }
          }
          const d = [2.5, 5, 0];
          if (step === 3) {
            for (let index = 1; index <= 5; index++) {
              polygon(svg, [terrace(a, b, index - 1), terrace(a, b, index), d].map(project), 'value', 0.23);
              polygon(svg, [terrace(b, c, index - 1), terrace(b, c, index), d].map(project), 'reference', 0.23);
            }
          }
          for (const [position, text, tone, dy] of [
            [a, 'A 番号0 / Y=0', 'value', 24],
            [b, 'B 番号1 / Y=5', 'reference', -20],
            [c, step < 2 ? 'C 番号1 / Y=5' : 'C 番号2 / Y=10', 'heap', -20],
          ] as const) {
            const [x, y] = project([...position]);
            point(svg, x!, y!, tone);
            label(svg, position === a ? x! : position === b ? 12 : width - 12, y! + dy, text, { align: position === a ? 'middle' : position === b ? 'start' : 'end', size: 12, bold: true });
          }
          if (step >= 2) {
            const [x, y] = project(d);
            point(svg, x!, y!, 'heap');
            label(svg, x! + 8, y! + 15, 'D Y=5', { size: 12, tone: 'heap' });
          }
          label(svg, middle, 24, step < 2 ? 'AB 一段差 / AC 一段差' : 'AB 一段差 / BC 一段差 / AC 二段差', { align: 'middle', size: 13 });
          box(svg, 12, 345, width - 24, 76, step < 2
            ? ['低い点を始点にそろえる', '最初の三角形 + 四角形4枚']
            : ['D = A + (C−A)×0.5', 'Y = 0 + (10−0)×0.5 = 5'], 'value');
          return;
        }

        const left = 36, right = width - 28;
        const x = (value: number) => left + value / 5 * (right - left);
        const y = (value: number) => 280 - value * 20;
        arrow(svg, left, 300, right + 8, 300);
        arrow(svg, left - 14, 294, left - 14, 54);
        label(svg, left - 14, 37, 'Y', { align: 'middle', bold: true });
        label(svg, right, 321, '横の位置 X', { align: 'end', size: 12 });
        let from = 0, to = 5;
        if (kind === 'edges') {
          from = step === 3 ? 10 : 0;
          to = [0, 5, 10, 5][step]!;
        }
        const segments = kind === 'edges' && step !== 1 && step !== 3 ? 1 : 5;
        const shown = kind === 'profile' ? [0, 1, 2, 5][step]! : segments;
        polygon(svg, [[x(0), y(from)], [x(5), y(to)], [x(5), 285], [x(0), 285]], 'neutral', 0.06);
        for (let index = 0; index <= 5; index++) {
          label(svg, x(index), 301, String(index), { align: 'middle', size: 12 });
        }
        if (kind === 'profile' && step === 0) {
          arrow(svg, x(0), y(0), x(5), y(5), 'neutral');
        }
        for (let index = 1; index <= Math.min(shown, segments); index++) {
          const previous = segments === 1 ? [0, from] : [index - 1, from + (to - from) * Math.floor(index / 2) / 3];
          const next = segments === 1 ? [5, to] : [index, from + (to - from) * Math.floor((index + 1) / 2) / 3];
          arrow(svg, x(previous[0]!), y(previous[1]!), x(next[0]!), y(next[1]!), index % 2 ? 'reference' : 'value');
          point(svg, x(next[0]!), y(next[1]!), index % 2 ? 'reference' : 'value');
          label(svg, x(next[0]!), y(next[1]!) - (index % 2 ? 17 : -18), Number(next[1]!.toFixed(3)).toString(), { align: 'middle', size: 12 });
        }
        point(svg, x(0), y(from));
        label(svg, middle, 24, kind === 'profile' ? '横から見る / Z=0' : ['Flat 差0', 'Slope 差1', 'Cliff 差2', 'Slope 差−1'][step]!, { align: 'middle', bold: true });
        box(svg, 12, 345, width - 24, 76, kind === 'profile'
          ? [['A=(0,0) → B=(5,5)', '横5 / 高さ5をつなぐ'], ['横 step/5', '高さ ((step+1)/2)/3'], ['step 1と2で高さ1.667', '平らな部分を一か所作る'], ['高さ 0 → 1.667 → 3.333 → 5', '五枚の四角形で一段を渡る']][step]!
          : [['番号0 → 0 / Y=0 → 0', '四角形1枚 = 三角形2枚'], ['番号0 → 1 / Y=0 → 5', '四角形5枚 = 三角形10枚'], ['番号0 → 2 / Y=0 → 10', '四角形1枚 = 三角形2枚'], ['番号2 → 1 / Y=10 → 5', '逆向きにも踊り場2か所']][step]!, 'value');
      },
    });
  },
} satisfies VizModule;
