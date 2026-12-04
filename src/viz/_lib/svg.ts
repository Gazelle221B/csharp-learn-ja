import { palette, type Tone } from './palette';

const ns = 'http://www.w3.org/2000/svg';

function element<K extends keyof SVGElementTagNameMap>(
  name: K, attributes: Record<string, string | number>,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(ns, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  return node;
}

export function canvas(stage: HTMLElement, width: number, height: number, description: string) {
  const svg = element('svg', {
    width, height, viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': description,
  });
  stage.append(svg);
  return svg;
}

export function label(
  svg: SVGSVGElement, x: number, y: number, content: string,
  { size = 14, align = 'start', tone, bold = false }: {
    size?: number;
    align?: 'start' | 'middle' | 'end';
    tone?: Tone;
    bold?: boolean;
  } = {},
) {
  const node = element('text', {
    x, y, fill: tone ? palette[tone] : palette.text, 'font-size': Math.max(12, size),
    'font-weight': bold ? 700 : 400, 'text-anchor': align, 'dominant-baseline': 'central',
  });
  node.textContent = content;
  svg.append(node);
  return node;
}

export function box(
  svg: SVGSVGElement, x: number, y: number, width: number, height: number,
  lines: string[], tone: Tone = 'neutral',
) {
  const color = palette[tone];
  svg.append(element('rect', {
    x, y, width, height, rx: 8, stroke: color,
    fill: `color-mix(in srgb, ${color} 9%, var(--viz-surface, #fff))`,
  }));
  lines.forEach((line, index) => {
    label(svg, x + width / 2, y + height / 2 + (index - (lines.length - 1) / 2) * 19,
      line, { align: 'middle', bold: index === 0 });
  });
}

export function arrow(
  svg: SVGSVGElement, x1: number, y1: number, x2: number, y2: number,
  tone: Tone = 'neutral',
) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const backX = x2 - 8 * Math.cos(angle);
  const backY = y2 - 8 * Math.sin(angle);
  const wingX = 4 * Math.sin(angle);
  const wingY = 4 * Math.cos(angle);
  svg.append(element('path', {
    d: `M ${x1} ${y1} L ${x2} ${y2} M ${backX + wingX} ${backY - wingY} L ${x2} ${y2} L ${backX - wingX} ${backY + wingY}`,
    fill: 'none', stroke: palette[tone], 'stroke-width': 2, 'stroke-linejoin': 'round',
  }));
}
