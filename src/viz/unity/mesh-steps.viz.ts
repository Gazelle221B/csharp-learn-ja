import type { VizModule } from '../index';
import { palette } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, canvas, label } from '../_lib/svg';
import { meshWinding, type MeshDiagram } from './mesh-lesson-steps';

export default {
  title: '点から面ができるまで',
  summary: '頂点の番号と三角形のつながりを一段ずつ確かめます。',
  mount(el, ctx, props) {
    const diagram = (props?.diagram as MeshDiagram | undefined) ?? meshWinding;
    return mountPlayer(el, ctx, {
      title: diagram.title,
      summary: diagram.summary,
      steps: () => diagram.steps.map((step) => step.note),
      render(stage, index, width) {
        const step = diagram.steps[index];
        const span = Math.max(1, Math.min(width - 36, 300));
        const inset = (width - span) / 2;
        const x = (v: number) => inset + v * span;
        const y = (v: number) => 16 + v * span;
        const svg = canvas(stage, width, span + 32, step.note);
        const ns = svg.namespaceURI;

        step.triangles?.forEach(([a, b, c], triangleIndex) => {
          const triangle = [step.vertices[a], step.vertices[b], step.vertices[c]];
          const tone = triangleIndex % 2 === 0 ? palette.value : palette.reference;
          const polygon = document.createElementNS(ns, 'polygon');
          polygon.setAttribute('points', triangle.map(([px, py]) => `${x(px)},${y(py)}`).join(' '));
          polygon.setAttribute('fill', `color-mix(in srgb, ${tone} 24%, transparent)`);
          polygon.setAttribute('stroke', tone);
          polygon.setAttribute('stroke-width', '2');
          svg.append(polygon);
          if (step.trace !== triangleIndex) return;
          const cx = triangle.reduce((sum, vertex) => sum + vertex[0], 0) / 3;
          const cy = triangle.reduce((sum, vertex) => sum + vertex[1], 0) / 3;
          triangle.forEach(([px, py], i) => {
            const [qx, qy] = triangle[(i + 1) % triangle.length];
            const innerX = (v: number) => x(cx + (v - cx) * 0.7);
            const innerY = (v: number) => y(cy + (v - cy) * 0.7);
            arrow(svg, innerX(px * 0.9 + qx * 0.1), innerY(py * 0.9 + qy * 0.1),
              innerX(px * 0.32 + qx * 0.68), innerY(py * 0.32 + qy * 0.68), 'accent');
          });
        });

        for (const [px, py, caption, dx = 0, dy = -14] of step.vertices) {
          const point = document.createElementNS(ns, 'circle');
          point.setAttribute('cx', String(x(px)));
          point.setAttribute('cy', String(y(py)));
          point.setAttribute('r', '4');
          point.setAttribute('fill', palette.text);
          svg.append(point);
          if (caption) label(svg, x(px) + dx, y(py) + dy, caption, { align: 'middle', bold: true });
        }

        for (const [fromX, fromY, toX, toY] of step.arrows ?? []) {
          arrow(svg, x(fromX), y(fromY), x(toX), y(toY), 'accent');
        }
        for (const [px, py, caption] of step.labels ?? []) {
          label(svg, x(px), y(py), caption, { align: 'middle' });
        }
      },
    });
  },
} satisfies VizModule;
