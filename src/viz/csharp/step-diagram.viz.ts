import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, canvas } from '../_lib/svg';
import { hasCompactColumns } from '../reference/concept-diagram';
import './step-diagram.css';

interface DiagramNode {
  id: string;
  label: string;
  detail?: string;
  tone?: Tone;
  code?: boolean;
  screen?: boolean;
}

interface DiagramStep {
  note: string;
  active: string[];
  values?: Record<string, string>;
}

interface Diagram {
  title: string;
  summary: string;
  rows: DiagramNode[][];
  edges?: [from: string, to: string][];
  steps: DiagramStep[];
}

const example: Diagram = {
  title: '文字をつないで表示する',
  summary: '名前をあいさつに入れ、できた文を画面に表示します。',
  rows: [
    [{ id: 'name', label: '名前', detail: 'あおい', tone: 'value' }],
    [{ id: 'message', label: 'あいさつ', detail: 'こんにちは、あおいさん' }],
    [{ id: 'screen', label: '画面', detail: '表示を待っています', tone: 'success' }],
  ],
  edges: [['name', 'message'], ['message', 'screen']],
  steps: [
    { note: '名前をあいさつに入れます。', active: ['name', 'message'] },
    { note: 'できた文を画面に表示します。', active: ['message', 'screen'], values: { screen: 'こんにちは、あおいさん' } },
  ],
};

export default {
  title: '流れと変化の図',
  summary: '矢印でつないだ箱を、段階ごとにたどります。',
  mount(el, ctx, props = {}) {
    const { title, summary, rows, steps, edges = [] } = props.rows === undefined
      ? example
      : props as unknown as Diagram;

    const compact = hasCompactColumns(rows, steps);
    return mountPlayer(el, ctx, {
      title, summary,
      steps: () => steps.map(({ note }) => note),
      render(stage, index, width) {
        const step = steps[index]!;
        const active = new Set(step.active);
        const diagram = document.createElement('div');
        diagram.className = 'step-diagram';
        if (compact) diagram.dataset.compactColumns = '';
        diagram.style.setProperty('--most-columns', String(Math.max(...rows.map((row) => row.length))));
        stage.append(diagram);

        rows.forEach((nodes, rowIndex) => {
          const row = document.createElement('div');
          row.className = 'diagram-row';
          row.style.setProperty('--diagram-columns', String(nodes.length));
          for (const { id, label, detail, tone = 'neutral', code, screen } of nodes) {
            const card = document.createElement('div');
            card.className = 'diagram-node';
            card.style.setProperty('--diagram-tone', palette[tone]);
            if (screen) card.dataset.screen = '';
            const heading = document.createElement('strong');
            if (active.has(id)) {
              card.dataset.active = '';
              const status = document.createElement('span');
              status.className = 'sr-only';
              status.textContent = 'この段階の注目点。';
              heading.append(status);
            }
            heading.append(label);
            card.append(heading);
            const value = step.values?.[id] ?? detail;
            if (value !== undefined) {
              const body = document.createElement(code ? 'code' : 'span');
              body.className = 'diagram-value';
              body.textContent = value;
              card.append(body);
            }
            row.append(card);
          }
          diagram.append(row);

          const next = rows[rowIndex + 1];
          if (!next) return;
          const links = edges.flatMap(([from, to]) => {
            const start = nodes.findIndex(({ id }) => id === from);
            const end = next.findIndex(({ id }) => id === to);
            return start < 0 || end < 0 ? [] : [{ start, end, selected: active.has(from) && active.has(to) }];
          });
          if (!links.length) return;
          const connectors = canvas(diagram, width, 28, '');
          connectors.setAttribute('aria-hidden', 'true');
          for (const { start, end, selected } of links) {
            arrow(connectors, (start + .5) * width / nodes.length, 0,
              (end + .5) * width / next.length, 27, selected ? 'accent' : 'neutral');
            if (selected) connectors.lastElementChild?.setAttribute('stroke-width', '3');
          }
        });
      },
    });
  },
} satisfies VizModule;
