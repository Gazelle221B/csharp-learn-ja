import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { canvas, label, arrow } from '../_lib/svg';
import { palette } from '../_lib/palette';

const notes = {
  coordinates: ['3行×5列の盤面です。行0は下側、列0は左側です。', '番号は 行×5＋列 です。行1・列2は番号7になります。', '偶数列の中心は半行上です。番号7の中心は X=0、Z=2 です。'],
  neighbors: ['番号7は行1・列2です。上下・左右にまず四つの隣があります。', '列2は偶数なので、斜めの二つは行を1増やします。隣は2・12・6・8・11・13です。', '番号7に地雷が一つあれば、六つの隣の数字が1増えます。番号1には足しません。'],
  bitmap: ['一つのセルに、横5個・縦7個の立方体を並べます。', '下の行から番号0〜34を付けます。対応するビットが1なら、その立方体を0.5持ち上げます。', '数字2の光る点を選びます。数字自体の文字オブジェクトは作りません。'],
  flood: ['3行×5列、地雷は右上の番号14だけです。番号0から開きます。', '0のマスを取り出して、まだ開いていない六つの隣へ進みます。数字があるマスで広がりを止めます。', '安全な14セルが開き、隠れた数が地雷1個と等しくなるので成功します。'],
  hit: ['番号7の立方体は X=−2.5 から2.5までです。カメラの光線を Y=0 に下ろします。', 'X=0、Z=2の中心を触ると、番号7が得られます。', '右端 X=2.5は隙間との境目です。厳密な不等号で除外するため、操作しません。'],
  ripple: ['触った点からの距離5、波紋の年齢0.2秒を調べます。', '波の先は50×0.2=10です。そこから距離5を引くと d=5になります。', '高さの量は(1−cos π)×(1−0.04)=1.92です。立方体を0.96下げます。'],
};

function rectangle(svg: SVGSVGElement, x: number, y: number, w: number, h: number, color: string) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  node.setAttribute('x', String(x)); node.setAttribute('y', String(y));
  node.setAttribute('width', String(w)); node.setAttribute('height', String(h));
  node.setAttribute('rx', '3'); node.setAttribute('fill', color);
  node.setAttribute('fill-opacity', '.16'); node.setAttribute('stroke', color);
  svg.append(node);
}

export default {
  title: 'Minecombの盤面と計算',
  summary: '六つの隣、配列番号、記号、空領域、隙間と波紋を具体的な盤面で確かめます。',
  mount(el, ctx, props) {
    const kind = typeof props?.kind === 'string' && Object.hasOwn(notes, props.kind)
      ? props.kind as keyof typeof notes : 'coordinates';
    return mountPlayer(el, ctx, {
      title: ({ coordinates: '行・列・番号を結ぶ', neighbors: '列の偶奇で隣が変わる', bitmap: '35個の立方体で数字を描く', flood: '0から広げて数字で止まる', hit: '隙間を操作から除く', ripple: '距離と年齢から波紋を求める' })[kind],
      summary: notes[kind].join(' '), steps: () => notes[kind],
      render(stage, step, width) {
        const svg = canvas(stage, width, width * 0.85, notes[kind][step]!);
        svg.setAttribute('viewBox', '0 0 300 255');
        if (kind === 'bitmap') {
          const bitmap = 0b00000_01110_01000_01110_00010_01110_00000n;
          for (let row = 0; row < 7; row++) for (let column = 0; column < 5; column++) {
            const index = row * 5 + column;
            const active = step === 2 && (bitmap & (1n << BigInt(index))) !== 0n;
            const x = 69 + column * 33, y = 204 - row * 29;
            rectangle(svg, x, y, 28, 24, active ? palette.value : palette.neutral);
            if (step === 1) label(svg, x + 14, y + 16, String(index), { size: 16, align: 'middle' });
          }
          return;
        }
        if (kind === 'hit') {
          rectangle(svg, 45, 90, 150, 100, palette.reference);
          rectangle(svg, 195, 90, 30, 100, palette.warning);
          label(svg, 120, 143, '番号7', { align: 'middle', size: 16 });
          label(svg, 44, 215, '−2.5', { size: 16, align: 'middle' });
          label(svg, 195, 215, '2.5', { size: 16, align: 'middle' });
          if (step >= 1) arrow(svg, 120, 28, 120, 120, 'value');
          if (step === 2) {
            arrow(svg, 195, 28, 195, 90, 'warning');
            label(svg, 210, 163, '隙間', { size: 16, align: 'middle' });
          }
          label(svg, 150, 237, step === 2 ? '端は選ばない' : 'Y=0の面で調べる', { align: 'middle', size: 16 });
          return;
        }
        if (kind === 'ripple') {
          const distance = step === 0 ? 0 : 5;
          const points: string[] = [];
          for (let x = 0; x <= 50; x++) {
            const d = 10 - x / 5;
            const h = d > 0 && d < 10 ? (1 - Math.cos(d * 2 * Math.PI / 10)) * 0.96 : 0;
            points.push(`${35 + x * 4.5},${180 - h * 55}`);
          }
          const path = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
          path.setAttribute('points', points.join(' ')); path.setAttribute('fill', 'none');
          path.setAttribute('stroke', palette.reference); path.setAttribute('stroke-width', '3'); svg.append(path);
          arrow(svg, 35, 190, 270, 190, 'neutral');
          label(svg, 150, 225, '距離 0 → 10', { size: 16, align: 'middle' });
          if (step >= 1) {
            arrow(svg, 147.5, 175, 147.5, 76, 'value');
            label(svg, 150, 48, step === 2 ? '1.92 → Y −0.96' : `距離${distance} / 0.2秒`, { align: 'middle', size: 16 });
          }
          return;
        }
        const neighbors = new Set([2, 12, 6, 8, 11, 13]);
        for (let row = 0; row < 3; row++) for (let column = 0; column < 5; column++) {
          const index = row * 5 + column;
          const x = 21 + column * 53, y = 169 - row * 61 + (column % 2) * 30;
          let tone: string = palette.neutral;
          if (index === 7 && kind !== 'flood') tone = palette.reference;
          if (kind === 'neighbors' && neighbors.has(index) && (step > 0 || [2, 12, 6, 8].includes(index))) tone = palette.value;
          if (kind === 'flood' && index === 14) tone = palette.warning;
          if (kind === 'flood' && index !== 14 && (step === 2 || (step === 1 && column < 3))) tone = palette.value;
          rectangle(svg, x, y, 44, 42, tone);
          let text = String(index);
          if (kind === 'neighbors' && step === 2) text = index === 7 ? '地雷' : neighbors.has(index) ? '1' : '0';
          if (kind === 'flood') text = index === 14 ? '地雷' : step === 0 && index !== 0 ? '?' : [9, 13].includes(index) ? '1' : '0';
          label(svg, x + 22, y + 26, text, { size: 16, align: 'middle' });
        }
        label(svg, 150, 23, kind === 'coordinates' && step === 2 ? '番号7 / 中心 (0, 2)' : '行0〜2 / 列0〜4', { size: 16, align: 'middle' });
      },
    });
  },
} satisfies VizModule;
