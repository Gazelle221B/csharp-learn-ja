import { palette, type Tone } from '../_lib/palette';

export type Point = readonly [number, number];

export function shape(svg: SVGSVGElement, points: readonly Point[], tone: Tone, fill = 20) {
  const node = document.createElementNS(svg.namespaceURI, points.length > 2 ? 'polygon' : 'polyline');
  node.setAttribute('points', points.map(point => point.join(',')).join(' '));
  node.setAttribute('stroke', palette[tone]);
  node.setAttribute('stroke-width', '1.5');
  node.setAttribute('stroke-linejoin', 'round');
  node.setAttribute('fill', fill && points.length > 2
    ? `color-mix(in srgb, ${palette[tone]} ${fill}%, var(--viz-surface))` : 'none');
  svg.append(node);
}

export function dot(svg: SVGSVGElement, [x, y]: Point, tone: Tone) {
  const node = document.createElementNS(svg.namespaceURI, 'circle');
  node.setAttribute('cx', String(x));
  node.setAttribute('cy', String(y));
  node.setAttribute('r', '3.5');
  node.setAttribute('fill', palette[tone]);
  svg.append(node);
}
