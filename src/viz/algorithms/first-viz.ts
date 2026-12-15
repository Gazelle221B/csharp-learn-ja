// 「データの扱い方とアルゴリズム」第 1〜5 回の操作できる図。
// first-figure.astro がこのファイルだけを読み、data-kind に合わせて描きます(共有の登録表は使いません)。
// 数は first-model.ts で求め、C# の例の出力と同じになることをテストで確かめています。
import type { VizContext } from '../index';
import { observeWidth } from '../_lib/layout';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { box, canvas, label } from '../_lib/svg';
import * as m from './first-model';

type Props = Record<string, unknown>;
type Mount = (el: HTMLElement, ctx: VizContext, props: Props) => () => void;

const ns = 'http://www.w3.org/2000/svg';
function shape(svg: SVGElement, name: string, attributes: Record<string, string | number>) {
  const node = document.createElementNS(ns, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  svg.append(node);
  return node;
}

const tint = (tone: Tone, percent: number) => `color-mix(in srgb, ${palette[tone]} ${percent}%, var(--viz-surface, #fff))`;

function choice(text: string, options: [value: string, label: string][], value: string, onChange: (value: string) => void) {
  const field = document.createElement('label');
  field.className = 'viz-field';
  field.append(`${text} `);
  const select = document.createElement('select');
  for (const [key, name] of options) select.add(new Option(name, key));
  select.value = value;
  select.addEventListener('change', () => onChange(select.value));
  field.append(select);
  return field;
}

function press(text: string, description: string, action: () => void) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = text;
  button.setAttribute('aria-label', description);
  button.addEventListener('click', action);
  return button;
}

/** 段階を進めるのではなく、値を変えて描き直す図の枠。段階プレーヤーと同じ見た目にする */
function panel(el: HTMLElement, ctx: VizContext, title: string, summary: string, draw: (stage: HTMLElement, width: number) => string, { reuse = false } = {}) {
  const section = document.createElement('section');
  section.className = 'viz-player';
  section.setAttribute('aria-label', `${title}。 ${summary}`);
  section.dataset.vizTheme = ctx.getTheme();
  const heading = document.createElement('h3');
  heading.className = 'viz-title';
  heading.textContent = title;
  const inputs = document.createElement('div');
  inputs.className = 'viz-inputs';
  const stage = document.createElement('div');
  stage.className = 'viz-stage';
  const note = document.createElement('p');
  note.className = 'viz-note';
  note.setAttribute('aria-live', 'polite');
  section.append(heading, inputs, stage, note);
  el.replaceChildren(section);
  const redraw = () => {
    const width = stage.clientWidth;
    if (width <= 0) return;
    const scrolled = stage.scrollLeft;
    if (!reuse) stage.replaceChildren();
    note.textContent = draw(stage, width);
    stage.scrollLeft = scrolled;
  };
  const unobserve = observeWidth(stage, redraw);
  const unsubscribe = ctx.onThemeChange((theme) => { section.dataset.vizTheme = theme; redraw(); });
  return {
    inputs, redraw,
    cleanup() { unobserve(); unsubscribe(); section.remove(); },
  };
}

const signed = (value: number) => (value > 0 ? `+${value}` : String(value));

// ---------------------------------------------------------------- 第 1 回

const growth: Mount = (el, ctx) => {
  const max = 40;
  let n = 8;
  let before = 0;
  let zoom = 'pairs';
  const kinds: { key: keyof m.TaskCounts; name: string; unit: string; tone: Tone; dash: string }[] = [
    { key: 'pairs', name: '二重', unit: '回', tone: 'heap', dash: '' },
    { key: 'linear', name: '比例', unit: '回', tone: 'reference', dash: '9 5' },
    { key: 'rounds', name: '対数', unit: '回戦', tone: 'stack', dash: '9 4 2 4' },
    { key: 'constant', name: '一定', unit: '回', tone: 'value', dash: '2 5' },
  ];
  const title = '人数 n を動かして、4 つの仕事の手数を比べる';
  const summary = '横軸が人数、縦軸が手数です。二重の線だけが大きく反り上がり、対数と一定の線はほとんど平らです。';
  const view = panel(el, ctx, title, summary, (stage, width) => {
    const top = zoom === 'pairs' ? m.taskCounts(max).pairs : max;
    const height = 300;
    const left = 44;
    const right = width - 52;
    const bottom = height - 34;
    const x = (value: number) => left + (value - 1) / (max - 1) * (right - left);
    const y = (value: number) => bottom - Math.min(value, top * 1.04) / (top * 1.04) * (bottom - 14);
    const svg = canvas(stage, width, height, summary);
    shape(svg, 'path', { d: `M ${left} 14 V ${bottom} H ${right}`, fill: 'none', stroke: palette.neutral, 'stroke-width': 1.5 });
    label(svg, left - 8, y(top), String(top), { size: 12, align: 'end' });
    label(svg, left - 8, bottom, '0', { size: 12, align: 'end' });
    label(svg, x(max), bottom + 18, `${max} 人`, { size: 12, align: 'end' });
    const counts = m.taskCounts(n);
    shape(svg, 'line', { x1: x(n), x2: x(n), y1: 14, y2: bottom, stroke: palette.accent, 'stroke-dasharray': '3 4' });
    label(svg, Math.min(x(n), right - 24), bottom + 18, `n = ${n}`, { size: 13, align: 'middle', bold: true, tone: 'accent' });
    let labelY = 0;
    for (const kind of kinds) {
      const points = Array.from({ length: max }, (_, i) => i + 1)
        .map((value) => ({ value, count: m.taskCounts(value)[kind.key] }))
        .filter(({ count }) => count <= top * 1.04);
      const last = points.at(-1)!;
      shape(svg, 'path', {
        d: points.map(({ value, count }, i) => `${i ? 'L' : 'M'} ${x(value)} ${y(count)}`).join(' '),
        fill: 'none', stroke: palette[kind.tone], 'stroke-width': 2.5, 'stroke-dasharray': kind.dash,
      });
      labelY = Math.max(labelY + 16, y(last.count));
      label(svg, x(last.value) + 6, labelY, kind.name, { size: 13, bold: true, tone: kind.tone });
      if (counts[kind.key] <= top * 1.04) {
        const dot = shape(svg, 'circle', { cx: x(n), cy: y(counts[kind.key]), r: 5, fill: palette[kind.tone], stroke: 'var(--viz-surface, #fff)', 'stroke-width': 2 });
        shape(dot as SVGElement, 'title', {}).textContent = `${kind.name} ${counts[kind.key]}`;
      }
    }
    const list = document.createElement('div');
    list.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(8.5rem,1fr));gap:.45rem;margin-top:.5rem;';
    const old = before ? m.taskCounts(before) : undefined;
    for (const kind of kinds) {
      const item = document.createElement('div');
      item.style.cssText = `border:1px solid ${palette[kind.tone]};border-left-width:5px;border-radius:8px;padding:.45rem .6rem;display:grid;gap:.1rem;`;
      const head = document.createElement('strong');
      head.textContent = `${kind.name}: ${counts[kind.key]} ${kind.unit}`;
      const compare = document.createElement('span');
      compare.style.fontSize = '.875rem';
      const previous = old?.[kind.key];
      compare.textContent = previous === undefined ? 'n を変えると何倍か出ます'
        : kind.key === 'rounds' ? `n = ${before} のときと比べて ${signed(counts.rounds - previous)}`
          : previous === 0 ? `n = ${before} のときは 0 回`
            : `n = ${before} のときの ${(Math.floor(counts[kind.key] * 10 / previous) / 10).toFixed(1)} 倍`;
      item.append(head, compare);
      list.append(item);
    }
    stage.append(list);
    return `n = ${n} のとき、全員と握手する手数は ${counts.pairs} 回で、1 枚ずつ配る ${counts.linear} 回より`
      + (counts.pairs > counts.linear ? 'ずっと多くなります。' : '多くはありません。人数が少ないうちは、増え方の差が表に出ないからです。');
  });
  const setN = (next: number) => {
    const value = Math.max(1, Math.min(max, next));
    if (value === n) return;
    before = n;
    n = value;
    slider.value = String(n);
    view.redraw();
  };
  const field = document.createElement('label');
  field.className = 'viz-field';
  field.append('人数 n ');
  const slider = document.createElement('input');
  slider.type = 'range';
  slider.min = '1';
  slider.max = String(max);
  slider.value = String(n);
  slider.style.width = 'min(14rem, 60vw)';
  slider.addEventListener('input', () => setN(Number(slider.value)));
  field.append(slider);
  view.inputs.append(
    field,
    press('半分にする', '人数を半分にする', () => setN(Math.ceil(n / 2))),
    press('2 倍にする', '人数を 2 倍にする', () => setN(n * 2)),
    choice('縦の目盛り', [['pairs', '二重に合わせる'], ['linear', '比例に合わせる']], zoom, (value) => { zoom = value; view.redraw(); }),
  );
  view.redraw();
  return view.cleanup;
};

const handshake: Mount = (el, ctx) => {
  let n = 5;
  return mountPlayer(el, ctx, {
    title: '1 人ずつ来て、先にいた全員と握手する',
    summary: '円に並んだ人を、握手した線でつなぎます。人数を変えると、線の本数が人数よりずっと速く増えます。',
    steps: () => {
      const pairs = m.handshakes(n);
      return [
        `${n} 人が順に来ます。新しく来た人が、先にいた全員と 1 回ずつ握手します。`,
        ...pairs.map(([newcomer, earlier], i) =>
          `${newcomer + 1} 人目が、${earlier + 1} 人目と握手します。ここまで ${i + 1} 回です。`
          + (i === pairs.length - 1 ? `全部で ${n} × ${n - 1} ÷ 2 = ${pairs.length} 回です。` : '')),
      ];
    },
    setup(controls, reset) {
      controls.append(choice('人数', [3, 4, 5, 6, 7, 8].map((value) => [String(value), `${value} 人`]), String(n), (value) => { n = Number(value); reset(); }));
    },
    render(stage, index, width) {
      const size = Math.min(width, 360);
      const svg = canvas(stage, width, size, `${index} 回目の握手まで`);
      const cx = width / 2;
      const radius = size / 2 - 34;
      const at = (i: number) => {
        const angle = -Math.PI / 2 + i / n * Math.PI * 2;
        return { x: cx + radius * Math.cos(angle), y: size / 2 + radius * Math.sin(angle) };
      };
      const pairs = m.handshakes(n).slice(0, index);
      const current = pairs.at(-1);
      pairs.forEach(([a, b], i) => {
        const from = at(a);
        const to = at(b);
        const now = i === pairs.length - 1;
        shape(svg, 'line', { x1: from.x, y1: from.y, x2: to.x, y2: to.y, stroke: palette[now ? 'accent' : 'neutral'], 'stroke-width': now ? 5 : 2 });
      });
      for (let i = 0; i < n; i++) {
        const { x, y } = at(i);
        const active = current?.includes(i) ?? false;
        shape(svg, 'circle', { cx: x, cy: y, r: 22, fill: active ? tint('accent', 22) : tint('neutral', 9), stroke: palette[active ? 'accent' : 'neutral'], 'stroke-width': active ? 3 : 1.5 });
        label(svg, x, y, `${i + 1}`, { size: 16, align: 'middle', bold: true });
      }
      label(svg, 2, 16, `ここまで ${index} 回`, { size: 16, bold: true });
    },
  });
};

const birthday: Mount = (el, ctx) => {
  let group: 'a' | 'b' = 'a';
  return mountPlayer(el, ctx, {
    title: '同じ誕生日の人を、2 つのやり方で探す',
    summary: '1 人来るごとに、先にいた全員と比べる三角形のマスと、暦の箱に付ける印を並べて進めます。',
    steps: () => {
      const arrivals = m.birthdayArrivals(m.birthdayGroups[group]);
      return [
        `${m.birthdayGroups[group].length} 人が 1 人ずつ来ます。左は先にいた全員と比べるやり方、右は日付の箱に印を付けるやり方です。`,
        ...arrivals.map(({ person, day, compared, compares, pairMatch, looks, boxMatch }) =>
          `${person + 1} 人目は通し ${day} 日です。` +
          (compared.length ? `先にいた ${compared.length} 人と比べて、合計 ${compares} 回になりました。` : person === 0 ? '比べる相手はまだいません。' : 'こちらはもう見つかったので、比べません。') +
          (pairMatch !== null ? `${pairMatch + 1} 人目と同じ日です。` : '') +
          (looks === null ? '' : boxMatch ? `暦の箱にはもう印があり、${looks} 回目で見つかりました。` : `暦の箱に印を付けます。見た回数は ${looks} 回です。`)),
      ];
    },
    setup(controls, reset) {
      controls.append(choice('組', [['a', 'A 組(6 人、同じ日あり)'], ['b', 'B 組(30 人、同じ日なし)']], group, (value) => { group = value as 'a' | 'b'; reset(); }));
    },
    render(stage, index, width) {
      const days = m.birthdayGroups[group];
      const arrivals = m.birthdayArrivals(days).slice(0, index);
      const side = width < 560;
      const panelWidth = side ? width : (width - 24) / 2;
      const n = days.length;
      const cell = Math.min(40, Math.floor((panelWidth - 34) / n));
      const triangle = n * cell + 60;
      const columns = 23;
      const boxSize = Math.floor(panelWidth / columns);
      const calendarHeight = Math.ceil(m.calendarBoxes / columns) * boxSize + 60;
      const height = side ? triangle + calendarHeight + 12 : Math.max(triangle, calendarHeight);
      const svg = canvas(stage, width, height, `${index} 人目まで`);
      const current = arrivals.at(-1);
      const last = arrivals.at(-1);
      label(svg, 0, 14, `全員と比べる: ${last?.compares ?? 0} 回`, { bold: true });
      for (let i = 0; i < n; i++) {
        const arrival = arrivals[i];
        for (let j = 0; j < i; j++) {
          const done = arrival?.compared.includes(j) ?? false;
          const hit = arrival?.pairMatch === j;
          const now = done && arrival === current;
          const x = 30 + j * cell;
          const y = 34 + i * cell;
          shape(svg, 'rect', { x, y, width: cell - 2, height: cell - 2, rx: 3, fill: hit ? palette.warning : done ? tint(now ? 'accent' : 'heap', now ? 60 : 45) : 'none', stroke: palette[done ? 'heap' : 'neutral'], 'stroke-opacity': done ? 1 : .35 });
          if (hit) label(svg, x + cell / 2 - 1, y + cell / 2, cell < 24 ? '○' : '同じ', { size: 12, align: 'middle', bold: true }).setAttribute('fill', 'var(--viz-surface, #fff)');
        }
        if (cell >= 20) label(svg, 24, 34 + i * cell + cell / 2, `${i + 1}`, { size: 12, align: 'end', bold: i === (current?.person ?? -1) });
      }
      const ox = side ? 0 : panelWidth + 24;
      const oy = side ? triangle + 12 : 0;
      const looks = arrivals.reduce<number>((value, { looks: now }) => now ?? value, 0);
      label(svg, ox, oy + 14, `暦に印を付ける: ${looks} 回・箱 ${m.calendarBoxes} 個`, { bold: true });
      const marked = new Map<number, boolean>();
      for (const { day, boxMatch, looks: now } of arrivals) if (now !== null) marked.set(day, boxMatch);
      for (let day = 0; day < m.calendarBoxes; day++) {
        const x = ox + day % columns * boxSize;
        const y = oy + 34 + Math.floor(day / columns) * boxSize;
        const hit = marked.get(day);
        const now = current?.day === day && current.looks !== null;
        shape(svg, 'rect', { x, y, width: boxSize - 2, height: boxSize - 2, rx: 2, fill: hit === undefined ? 'none' : hit ? palette.warning : now ? palette.accent : palette.value, stroke: palette.neutral, 'stroke-opacity': day === 0 ? .15 : .4 });
      }
    },
  });
};

// ---------------------------------------------------------------- 第 2 回

const search: Mount = (el, ctx, props) => {
  const unsorted = props.mode === 'unsorted';
  const a = unsorted ? m.unsortedTickets : m.sortedTickets;
  const targets = unsorted ? [9, 17, 64, 75, 50] : [47, 3, 70, 21, 50, 1, 99];
  let target = targets[0]!;
  let method: 'linear' | 'binary' = unsorted ? 'binary' : 'binary';
  const run = () => (method === 'binary' ? m.binaryLooks(a, target) : m.linearLooks(a, target));
  return mountPlayer(el, ctx, {
    title: unsorted ? '番号順でない控えを、半分ずつ捨てて探すと' : '整理券の控えから番号を探す',
    summary: unsorted
      ? '並んでいない控えでは、捨てた側に目当ての番号があることがあります。'
      : '番号順にそろえた控えで、順に探すやり方と半分ずつ捨てるやり方の見た回数を比べます。',
    steps: () => {
      const { looks, found } = run();
      return [
        method === 'binary' ? `${target} 番を探します。まだ調べていない範囲は、控え全部です。` : `${target} 番を、前から 1 枚ずつ見て探します。`,
        ...looks.map(({ mid, value, result }, i) => {
          const start = method === 'binary' ? `${i + 1} 回目は真ん中の ${mid} 番で、${value} です。` : `${i + 1} 回目は ${mid} 番で、${value} です。`;
          if (result === 'found') return `${start}探している番号なので、ここで終わります。`;
          if (method === 'linear') return `${start}違うので、次の 1 枚へ進みます。`;
          const trusted = result === 'left'
            ? `${value} は ${target} より小さいので、${mid} 番とその左を全部捨てます。`
            : `${value} は ${target} より大きいので、${mid} 番とその右を全部捨てます。`;
          return start + trusted + (unsorted ? 'でも、並んでいないので本当はそう言い切れません。' : '');
        }),
        ...(found < 0 ? [unsorted && a.includes(target)
          ? `範囲が空になり「見つからない」と答えました。でも ${target} は ${a.indexOf(target)} 番にあります。`
          : `調べる範囲がなくなりました。${target} 番は控えにありません。見た回数は ${looks.length} 回です。`] : []),
      ];
    },
    setup(controls, reset) {
      controls.append(
        choice('探す番号', targets.map((value) => [String(value), `${value}${a.includes(value) ? '' : '(ない番号)'}`]), String(target), (value) => { target = Number(value); reset(); }),
        ...(unsorted ? [] : [choice('探し方', [['binary', '半分ずつ捨てる'], ['linear', '前から順に']], method, (value) => { method = value as typeof method; reset(); })]),
      );
    },
    render(stage, index, width) {
      const { looks, found } = run();
      const look = looks[Math.min(index, looks.length) - 1];
      const ended = index > looks.length;
      const columns = width < 520 ? Math.min(8, a.length) : a.length;
      const cell = Math.floor(width / columns);
      const rows = Math.ceil(a.length / columns);
      const svg = canvas(stage, width, rows * 104 + 78, `${index} 段目`);
      const lo = index === 0 ? 0 : ended ? 0 : look!.lo;
      const hi = index === 0 ? a.length : ended ? 0 : look!.hi;
      a.forEach((value, i) => {
        const x = i % columns * cell;
        const y = 34 + Math.floor(i / columns) * 104;
        const seen = method === 'linear' && index > 0 && i < (look?.mid ?? 0);
        const alive = method === 'binary' ? !ended && i >= lo && i < hi : !ended && !seen;
        const now = look?.mid === i && index > 0 && !ended;
        const tone: Tone = now ? (look!.result === 'found' ? 'success' : 'accent') : alive ? 'reference' : 'neutral';
        box(svg, x + 2, y, cell - 4, 44, [String(value)], tone);
        if (!alive && !now) shape(svg, 'line', { x1: x + 6, y1: y + 40, x2: x + cell - 6, y2: y + 4, stroke: palette.neutral, 'stroke-width': 2 });
        label(svg, x + cell / 2, y - 12, `${i}`, { size: 12, align: 'middle' });
        if (now) {
          shape(svg, 'path', { d: `M ${x + cell / 2 - 7} ${y + 62} L ${x + cell / 2} ${y + 50} L ${x + cell / 2 + 7} ${y + 62} Z`, fill: palette.accent });
          label(svg, x + cell / 2, y + 74, look!.result === 'found' ? '見つけた' : '見る', { size: 12, align: 'middle', bold: true });
        }
      });
      const other = method === 'binary' ? m.linearLooks(a, target) : m.binaryLooks(a, target);
      const counts: [string, number, Tone][] = [
        ['半分ずつ', method === 'binary' ? looks.length : other.looks.length, 'accent'],
        ['順に', method === 'linear' ? looks.length : other.looks.length, 'heap'],
      ];
      const longest = Math.max(...counts.map(([, count]) => count));
      counts.forEach(([name, count, tone], i) => {
        const y = rows * 104 + 14 + i * 28;
        label(svg, 0, y + 10, name, { size: 13 });
        shape(svg, 'rect', { x: 62, y, width: Math.max(8, count / longest * (width - 130)), height: 20, rx: 4, fill: palette[tone] });
        label(svg, 70 + Math.max(8, count / longest * (width - 130)), y + 10, `${count} 回`, { size: 13, bold: true });
      });
      if (ended && found < 0) label(svg, width, 12, '範囲が空 → ない', { size: 13, align: 'end', bold: true, tone: 'warning' });
    },
  });
};

const boundary: Mount = (el, ctx) => {
  const cases: [value: string, name: string, line: number[], x: number][] = [
    ['150', '150 cm(3 人いる)', m.heights, 150], ['149', '149 cm(いない)', m.heights, 149],
    ['170', '170 cm(誰より高い)', m.heights, 170], ['130', '130 cm(誰より低い)', m.heights, 130],
    ['empty', '人がいない列で 150 cm', [], 150],
  ];
  let selected = cases[0]!;
  return mountPlayer(el, ctx, {
    title: '「x 以上が始まる位置」を探す',
    summary: '左は x 未満、右は x 以上と決まった所を広げ、間のまだの部分がなくなった所が答えです。',
    steps: () => {
      const [, , line, x] = selected;
      const { looks, start } = m.boundaryLooks(line, x);
      const count = m.boundaryLooks(line, x + 1).start - start;
      return [
        line.length ? `${x} cm 以上の人が始まる位置を探します。最初は全員が「まだ」です。` : '列に誰もいません。まだの部分が最初からないので、1 回も見ずに終わります。',
        ...looks.map(({ mid, value, smaller }, i) => smaller
          ? `${i + 1} 回目: ${mid} 番の ${value} cm は ${x} 未満です。${mid} 番までを「${x} 未満」に入れます。`
          : `${i + 1} 回目: ${mid} 番の ${value} cm は ${x} 以上です。${mid} 番から右を「${x} 以上」に入れます。`),
        `境目は ${start} 番です。${count > 0 ? `${x} cm の人は、ここから ${count} 人います。` : `${x} cm の人はいません。入るなら ${start} 番です。`}`,
      ];
    },
    setup(controls, reset) {
      controls.append(choice('探す背の高さ', cases.map(([value, name]) => [value, name]), selected[0], (value) => { selected = cases.find(([key]) => key === value)!; reset(); }));
    },
    render(stage, index, width) {
      const [, , line, x] = selected;
      const { looks, start } = m.boundaryLooks(line, x);
      const done = index > looks.length || line.length === 0;
      const state = index === 0 ? { lo: 0, hi: line.length } : done ? { lo: start, hi: start } : looks[index - 1]!.smaller
        ? { lo: looks[index - 1]!.mid + 1, hi: looks[index - 1]!.hi } : { lo: looks[index - 1]!.lo, hi: looks[index - 1]!.mid };
      const mid = done || index === 0 ? -1 : looks[index - 1]!.mid;
      const height = 290;
      const svg = canvas(stage, width, height, `${index} 段目`);
      const count = Math.max(line.length, 1);
      const cell = Math.min(80, (width - 8) / count);
      const startX = (width - cell * count) / 2;
      const base = 210;
      const zone = (from: number, to: number, name: string, tone: Tone) => {
        if (to <= from) return;
        shape(svg, 'rect', { x: startX + from * cell + 2, y: 30, width: (to - from) * cell - 4, height: base - 26, rx: 8, fill: tint(tone, 12), stroke: palette[tone], 'stroke-dasharray': tone === 'neutral' ? '6 4' : '' });
        label(svg, startX + (from + to) / 2 * cell, 16, name, { size: 13, align: 'middle', bold: true, tone });
      };
      zone(0, state.lo, `${x} 未満`, 'heap');
      zone(state.lo, state.hi, 'まだ', 'neutral');
      zone(state.hi, line.length, `${x} 以上`, 'value');
      line.forEach((value, i) => {
        const barHeight = value; // 高さは 0 cm から描く。差を大げさに見せない
        const now = i === mid;
        shape(svg, 'rect', { x: startX + i * cell + cell * .22, y: base - barHeight, width: cell * .56, height: barHeight, rx: 4, fill: now ? palette.accent : palette.neutral, 'fill-opacity': now ? 1 : .55 });
        label(svg, startX + (i + .5) * cell, base - barHeight - 11, `${value}`, { size: 12, align: 'middle', bold: now });
        label(svg, startX + (i + .5) * cell, base + 16, `${i} 番`, { size: 12, align: 'middle', bold: now });
      });
      if (line.length === 0) label(svg, width / 2, 120, '誰もいない列', { size: 15, align: 'middle', bold: true });
      if (done) {
        const at = line.length ? startX + start * cell : width / 2;
        shape(svg, 'line', { x1: at, x2: at, y1: 30, y2: base + 34, stroke: palette.accent, 'stroke-width': 4 });
        label(svg, Math.max(40, Math.min(width - 40, at)), base + 52, `境目 ${start} 番`, { size: 15, align: 'middle', bold: true, tone: 'accent' });
      }
    },
  });
};

// ---------------------------------------------------------------- 第 3 回

const methodNames: [m.SortMethod, string][] = [
  ['selection', '選ぶ(最小を選んで先頭へ)'], ['insertion', '入れる(入る所まで戻す)'], ['bubble', '隣どうしを入れ替える'],
];

const sort: Mount = (el, ctx, props) => {
  let method = (props.method as m.SortMethod | undefined) ?? 'selection';
  let input: keyof typeof m.sortInputs = 'scattered';
  return mountPlayer(el, ctx, {
    title: '1 回比べるごとに、並びを進める',
    summary: '棒の高さが値です。比べている 2 本、決まった範囲、ここまでの手数を 1 段ずつ見ます。',
    steps: () => m.sortSteps(method, m.sortInputs[input]).map(({ note }) => note),
    setup(controls, reset) {
      controls.append(
        choice('やり方', methodNames, method, (value) => { method = value as m.SortMethod; reset(); }),
        choice('はじめの並び', [['scattered', 'ばらばら'], ['sorted', '整列済み'], ['reversed', '逆順']], input, (value) => { input = value as typeof input; reset(); }),
      );
    },
    render(stage, index, width) {
      const steps = m.sortSteps(method, m.sortInputs[input]);
      const step = steps[index]!;
      const height = 320;
      const svg = canvas(stage, width, height, step.note);
      const n = step.array.length;
      const cell = Math.min(92, width / n);
      const startX = (width - cell * n) / 2;
      const base = 240;
      const [from, to] = step.settled;
      if (to > from) {
        shape(svg, 'rect', { x: startX + from * cell + 2, y: 26, width: (to - from) * cell - 4, height: base - 20, rx: 8, fill: tint('success', 10), stroke: palette.success, 'stroke-dasharray': '6 4' });
        label(svg, startX + (from + to) / 2 * cell, 14, method === 'insertion' && index < steps.length - 1 ? '並んでいる' : '決まり', { size: 13, align: 'middle', bold: true, tone: 'success' });
      }
      step.array.forEach((value, i) => {
        const barHeight = value * 30;
        const comparing = step.compare?.includes(i) ?? false;
        const moved = step.moved.includes(i);
        const tone: Tone = comparing ? 'accent' : moved ? 'heap' : 'reference';
        const x = startX + i * cell + cell * .16;
        shape(svg, 'rect', { x, y: base - barHeight, width: cell * .68, height: barHeight, rx: 5, fill: comparing || moved ? palette[tone] : tint('reference', 55) });
        label(svg, startX + (i + .5) * cell, base - barHeight - 12, `${value}`, { size: 16, align: 'middle', bold: true });
        label(svg, startX + (i + .5) * cell, base + 16, `${i} 番`, { size: 12, align: 'middle' });
        if (comparing) label(svg, startX + (i + .5) * cell, base + 36, '比べる', { size: 12, align: 'middle', bold: true, tone: 'accent' });
        else if (moved) label(svg, startX + (i + .5) * cell, base + 36, '動いた', { size: 12, align: 'middle', bold: true, tone: 'heap' });
      });
      label(svg, width / 2, height - 22, `比べた ${step.compares} 回 ・ ${method === 'insertion' ? 'ずらした' : '入れ替えた'} ${step.moves} 回`, { size: 16, align: 'middle', bold: true });
    },
  });
};

const stable: Mount = (el, ctx) => {
  let method: 'selection' | 'insertion' = 'selection';
  return mountPlayer(el, ctx, {
    title: '同じ地区の荷物は、届いた順のままか',
    summary: '箱の右下の数字は届いた順です。選ぶ並べ替えでは、地区 2 の A と C の順番が入れ替わります。',
    steps: () => {
      const states = m.parcelPasses(method);
      const final = states.at(-1)!.list.filter(({ area }) => area === 2).map(({ name }) => name);
      return states.map(({ moved, list }, i) => {
        if (i === 0) return '届いた順に並んでいます。これを地区の番号が小さい順に並べ替えます。';
        const verdict = i === states.length - 1
          ? (final.join('') === 'AC' ? '地区 2 は届いた順の A、C のままです。' : '地区 2 は C、A の順になり、先に届いた A が後ろへ回りました。') : '';
        if (!moved) return `${i} 周目は並びが変わりません。${verdict}`;
        const [to, from] = moved;
        return (method === 'selection'
          ? `${i} 周目: 地区 ${list[to]!.area} の ${list[to]!.name} を ${to} 番へ選び、そこにいた ${list[from]!.name} が ${from} 番へ飛びました。`
          : `${i} 周目: ${list[to]!.name} を、同じか小さい地区の後ろの ${to} 番へ入れました。`) + verdict;
      });
    },
    setup(controls, reset) {
      controls.append(choice('やり方', [['selection', '選ぶ並べ替え'], ['insertion', '入れる並べ替え']], method, (value) => { method = value as typeof method; reset(); }));
    },
    render(stage, index, width) {
      const states = m.parcelPasses(method);
      const { list, moved } = states[index]!;
      const svg = canvas(stage, width, 210, `${index} 周目`);
      const cell = Math.min(124, width / list.length);
      const startX = (width - cell * list.length) / 2;
      const order = new Map(m.parcels.map(({ name }, i) => [name, i + 1]));
      const last = index === states.length - 1;
      list.forEach((parcel, i) => {
        const x = startX + i * cell + 3;
        const tone: Tone = moved?.includes(i) ? 'accent' : parcel.area === 2 ? 'heap' : 'neutral';
        shape(svg, 'rect', { x, y: 44, width: cell - 6, height: 100, rx: 8, fill: tint(tone, parcel.area === 2 ? 26 : 10), stroke: palette[tone], 'stroke-width': moved?.includes(i) ? 3 : 1.5 });
        label(svg, x + cell / 2 - 3, 74, parcel.name, { size: 24, align: 'middle', bold: true });
        label(svg, x + cell / 2 - 3, 102, `地区 ${parcel.area}`, { size: 13, align: 'middle' });
        label(svg, x + cell / 2 - 3, 126, `届いた順 ${order.get(parcel.name)}`, { size: 12, align: 'middle' });
        label(svg, x + cell / 2 - 3, 28, `${i} 番`, { size: 12, align: 'middle' });
      });
      const twos = list.map(({ area }, i) => [area, i] as const).filter(([area]) => area === 2).map(([, i]) => i);
      const center = (i: number) => startX + (i + .5) * cell;
      const kept = order.get(list[twos[0]!]!.name)! < order.get(list[twos[1]!]!.name)!;
      shape(svg, 'path', { d: `M ${center(twos[0]!)} 152 V 168 H ${center(twos[1]!)} V 152`, fill: 'none', stroke: palette[kept ? 'success' : 'warning'], 'stroke-width': 2.5 });
      label(svg, (center(twos[0]!) + center(twos[1]!)) / 2, 188, kept ? (last ? '地区 2 は届いた順のまま' : '地区 2 の A → C') : '地区 2 の順番が逆になった', { size: 14, align: 'middle', bold: true, tone: kept ? 'success' : 'warning' });
    },
  });
};

// ---------------------------------------------------------------- 第 4 回

const divide: Mount = (el, ctx, props) => {
  let mode = (props.mode as 'merge' | 'quick' | undefined) ?? 'merge';
  const run = () => (mode === 'merge' ? m.mergeSortEvents(m.divideInput) : m.quickSortEvents(m.divideInput, 'right'));
  const a = m.divideInput;
  return mountPlayer(el, ctx, {
    title: '8 個の値を、分けて並べる',
    summary: 'マージソートは分けてから合わせる段で並び、クイックソートは分ける段で並びます。',
    steps: () => {
      const { events, compares } = run();
      return [
        `${a.join(' ')} を並べます。${mode === 'merge' ? '半分に分けることだけをくり返し、1 個になったら合わせていきます。' : '一番右の値を基準にして、小さい値を左、大きい値を右へ分けます。'}`,
        ...events.map(({ kind, lo, values, pivot }, i) => {
          if (kind === 'split') return `${values.join(' ')} を半分に分けます。まだ並びは変わりません。`;
          if (kind === 'merge') return `並んだ 2 つの束を合わせて ${values.join(' ')} にしました。ここまで ${run().events[i]!.compares} 回比べています。`;
          const value = values[pivot! - lo]!;
          return `基準 ${value} を ${pivot} 番に置きました。左は ${value} より小さい値、右は ${value} 以上の値です。基準の場所はもう変わりません。`;
        }),
        `並べ終えました。比べたのは ${compares} 回です。`,
      ];
    },
    setup(controls, reset) {
      controls.append(choice('やり方', [['merge', 'マージソート'], ['quick', 'クイックソート']], mode, (value) => { mode = value as typeof mode; reset(); }));
    },
    render(stage, index, width) {
      const { events, sorted } = run();
      const rows = 4;
      const rowHeight = 62;
      const height = rows * rowHeight + 110;
      const svg = canvas(stage, width, height, `${index} 段目`);
      const left = 4;
      const cell = (width - left * 2) / a.length;
      const draw = (lo: number, values: number[], row: number, tone: Tone, marks: number[] = [], strong = false) => {
        const y = 28 + row * rowHeight;
        shape(svg, 'rect', { x: left + lo * cell + 2, y, width: values.length * cell - 4, height: 40, rx: 9, fill: tint(tone, strong ? 30 : 10), stroke: palette[tone], 'stroke-width': strong ? 3 : 1.5 });
        values.forEach((value, i) => {
          const at = lo + i;
          if (marks.includes(at)) shape(svg, 'circle', { cx: left + (at + .5) * cell, cy: y + 20, r: 16, fill: palette.accent });
          const node = label(svg, left + (at + .5) * cell, y + 20, `${value}`, { size: 16, align: 'middle', bold: true });
          if (marks.includes(at)) node.setAttribute('fill', 'var(--viz-surface, #fff)');
        });
      };
      label(svg, 0, 12, mode === 'merge' ? '上から分け、下から合わせる' : '上から下へ、分けるだけ', { size: 13, bold: true });
      const shown = events.slice(0, index);
      const current = index > 0 && index <= events.length ? events[index - 1] : undefined;
      const latest = new Map<string, m.DivideEvent>();
      for (const event of shown) latest.set(`${event.depth}:${event.lo}`, event);
      const offset = mode === 'merge' ? 0 : -1;
      for (const event of latest.values()) {
        const strong = event === current;
        if (event.kind === 'partition') draw(event.lo, event.values, event.depth + offset, strong ? 'accent' : 'reference', [event.pivot!], strong);
        else draw(event.lo, event.values, event.depth, strong ? 'accent' : event.kind === 'merge' ? 'success' : 'neutral', [], strong);
      }
      // 2 個に分けた所は、その下に 1 個ずつの束も描く。合わせた後も、元の 1 個を残して見せる
      for (const event of shown) {
        if (event.kind !== 'split' || event.hi - event.lo !== 2) continue;
        event.values.forEach((value, i) => draw(event.lo + i, [value], event.depth + 1, 'neutral'));
      }
      const bottom = 28 + rows * rowHeight;
      if (mode === 'merge') {
        label(svg, 0, bottom + 8, '借りた箱(合わせるときの写し先)', { size: 12 });
        for (let i = 0; i < a.length; i++) {
          const filled = current?.kind === 'merge' && i >= current.lo && i < current.hi;
          shape(svg, 'rect', { x: left + i * cell + 2, y: bottom + 20, width: cell - 4, height: 34, rx: 4, fill: filled ? tint('heap', 35) : 'none', stroke: palette.heap, 'stroke-dasharray': '4 3' });
          if (filled) label(svg, left + (i + .5) * cell, bottom + 37, `${current.values[i - current.lo]}`, { size: 15, align: 'middle', bold: true });
        }
      } else {
        const array = index > events.length ? sorted : index === 0 ? a : (() => {
          const state = [...a];
          for (const event of shown) event.values.forEach((value, i) => { state[event.lo + i] = value; });
          return state;
        })();
        label(svg, 0, bottom + 8, '配列の今の中身(借りた箱はない)', { size: 12 });
        array.forEach((value, i) => {
          const fixed = shown.some(({ pivot }) => pivot === i) || index > events.length;
          shape(svg, 'rect', { x: left + i * cell + 2, y: bottom + 20, width: cell - 4, height: 34, rx: 4, fill: fixed ? tint('success', 25) : 'none', stroke: palette[fixed ? 'success' : 'neutral'] });
          label(svg, left + (i + .5) * cell, bottom + 37, `${value}`, { size: 15, align: 'middle', bold: fixed });
        });
      }
      if (index > events.length) label(svg, width / 2, height - 12, `完成: ${sorted.join(' ')}`, { size: 14, align: 'middle', bold: true, tone: 'success' });
    },
  });
};

const bias: Mount = (el, ctx) => {
  let input: keyof typeof m.biasInputs = 'sorted';
  let rule: m.PivotRule = 'right';
  const inputNames: [keyof typeof m.biasInputs, string][] = [['scattered', 'ばらばら'], ['sorted', '整列済み'], ['same', '全部同じ']];
  const ruleNames: [m.PivotRule, string][] = [['right', '右端の値'], ['middle', '真ん中の値'], ['three', '真ん中の値で 3 つに分ける']];
  const title = '分け方の偏りを、段の深さで見る';
  const summary = '帯 1 本が、分けた範囲 1 つです。下へ行くほど呼び出しが重なっていて、濃い部分がその回で決まった基準の値です。';
  const view = panel(el, ctx, title, summary, (stage, width) => {
    const { events, compares, depth } = m.quickSortEvents(m.biasInputs[input], rule);
    const n = m.biasInputs[input].length;
    const rowHeight = Math.max(17, Math.min(44, 264 / depth));
    const top = 26;
    const chart = depth * rowHeight;
    const svg = canvas(stage, width, top + chart + 112, summary);
    const left = 34;
    const cell = (width - left - 4) / n;
    label(svg, left, 12, `${n} 個の範囲`, { size: 12 });
    for (let d = 1; d <= depth; d++) if (depth <= 6 || d % 5 === 0 || d === 1) label(svg, left - 8, top + (d - .5) * rowHeight, `${d}`, { size: 12, align: 'end' });
    for (const { lo, hi, depth: d, pivot, same } of events) {
      const y = top + (d - 1) * rowHeight + 1;
      shape(svg, 'rect', { x: left + lo * cell + 1, y, width: (hi - lo) * cell - 2, height: rowHeight - 3, rx: 3, fill: tint('reference', 22), stroke: palette.reference });
      shape(svg, 'rect', { x: left + pivot! * cell + 1, y, width: same! * cell - 2, height: rowHeight - 3, rx: 3, fill: palette.accent });
    }
    const results = ruleNames.map(([key, name]) => ({ key, name, ...m.quickSortEvents(m.biasInputs[input], key) }));
    const longest = Math.max(...results.map((result) => result.compares));
    results.forEach((result, i) => {
      const y = top + chart + 16 + i * 30;
      const now = result.key === rule;
      label(svg, 0, y + 10, result.key === 'three' ? '3 つに' : result.key === 'middle' ? '真ん中' : '右端', { size: 13, bold: now });
      shape(svg, 'rect', { x: 58, y, width: result.compares / longest * (width - 130), height: 20, rx: 4, fill: now ? palette.accent : tint('neutral', 45) });
      label(svg, 66 + result.compares / longest * (width - 130), y + 10, `${result.compares} 回`, { size: 13, bold: now });
    });
    const shape16 = input === 'sorted' && rule === 'right' ? '毎回、右端が一番大きい値なので、1 個ずつしか減りません。'
      : input === 'same' && rule !== 'three' ? 'どれも「基準より小さい」にならず、全部が右側に残ります。'
        : input === 'same' ? '同じ値をまとめて真ん中に集めるので、1 段で終わります。' : '左右にほどよく分かれるので、浅い段で終わります。';
    return `${inputNames.find(([key]) => key === input)![1]}の 16 個を、${ruleNames.find(([key]) => key === rule)![1]}を基準に並べると、比べた ${compares} 回、深さ ${depth} です。${shape16}`;
  });
  view.inputs.append(
    choice('はじめの並び', inputNames, input, (value) => { input = value as typeof input; view.redraw(); }),
    choice('基準の決め方', ruleNames, rule, (value) => { rule = value as m.PivotRule; view.redraw(); }),
  );
  view.redraw();
  return view.cleanup;
};

// ---------------------------------------------------------------- 第 5 回

const calls: Mount = (el, ctx, props) => {
  let n = 5;
  let memo = props.memo === true;
  return mountPlayer(el, ctx, {
    title: 'Fib の呼び出しを、木にして数える',
    summary: '丸 1 つが呼び出し 1 回です。記録なしでは同じ番号の丸が何度も現れ、記録ありでは 2 回目からその場で答えが返ります。',
    steps: () => {
      const { nodes } = m.fibTree(n, memo);
      return [
        `Fib(${n}) を求めます。${memo ? '計算した答えは記録し、次からは記録を見ます。' : '答えを記録せずに、必要になるたびに計算します。'}`,
        ...nodes.map(({ n: k, value, fromMemo, repeated }, i) => fromMemo
          ? `${i + 1} 回目: Fib(${k}) は記録に ${value} があるので、下へ進まずに返します。`
          : k < 2 ? `${i + 1} 回目: Fib(${k}) は計算せずに ${value} です。`
            : `${i + 1} 回目: Fib(${k}) を計算します。${repeated ? `前にも計算した Fib(${k}) を、もう一度最初から求めています。` : ''}`),
      ];
    },
    setup(controls, reset) {
      controls.append(
        choice('番号', [4, 5, 6].map((value) => [String(value), `Fib(${value})`]), String(n), (value) => { n = Number(value); reset(); }),
        choice('記録', [['no', '記録なし'], ['yes', '記録あり']], memo ? 'yes' : 'no', (value) => { memo = value === 'yes'; reset(); }),
      );
    },
    render(stage, index, width) {
      const { nodes, leaves } = m.fibTree(n, memo);
      const rowHeight = 62;
      const depth = Math.max(...nodes.map((node) => node.depth)) + 1;
      const height = depth * rowHeight + 46;
      const svg = canvas(stage, width, height, `${index} 回目まで`);
      const radius = Math.max(11, Math.min(20, width / leaves / 2 - 2));
      const at = (node: m.FibNode) => ({ x: radius + 2 + (leaves < 2 ? width / 2 : node.x / (leaves - 1) * (width - radius * 2 - 4)), y: 28 + node.depth * rowHeight });
      const shown = nodes.slice(0, index);
      for (const node of nodes) {
        if (node.parent === null) continue;
        const from = at(nodes[node.parent]!);
        const to = at(node);
        shape(svg, 'line', { x1: from.x, y1: from.y + radius, x2: to.x, y2: to.y - radius, stroke: palette.neutral, 'stroke-opacity': node.id < index ? 1 : .2, 'stroke-width': 1.5 });
      }
      for (const node of nodes) {
        const { x, y } = at(node);
        const visible = node.id < index;
        const tone: Tone = !visible ? 'neutral' : node.fromMemo ? 'success' : node.repeated ? 'warning' : 'reference';
        shape(svg, 'circle', { cx: x, cy: y, r: radius, fill: visible ? tint(tone, node.id === index - 1 ? 45 : 18) : 'none', stroke: palette[tone], 'stroke-opacity': visible ? 1 : .3, 'stroke-width': node.id === index - 1 ? 4 : 2, 'stroke-dasharray': visible && node.repeated ? '4 3' : '' });
        if (visible) label(svg, x, y, `${node.n}`, { size: 14, align: 'middle', bold: true });
        if (visible && node.fromMemo) label(svg, x, y + radius + 10, '記録', { size: 12, align: 'middle', tone: 'success', bold: true });
      }
      const again = shown.filter(({ repeated, fromMemo, n: k }) => repeated && !fromMemo && k >= 2).length;
      label(svg, 0, height - 12, `呼んだ ${index} 回`, { size: 15, bold: true });
      label(svg, width, height - 12, memo ? `記録を使った ${shown.filter(({ fromMemo }) => fromMemo).length} 回` : `計算し直した ${again} 回`, { size: 15, align: 'end', bold: true, tone: memo ? 'success' : 'warning' });
    },
  });
};

const routes: Mount = (el, ctx) => {
  const original = m.routeMap.map((line) => [...line]);
  let map = original.map((line) => [...line]);
  let filled = map.length;
  let focus: [number, number] = [map.length - 1, map[0]!.length - 1];
  const title = '地図を変えて、道順の表を埋め直す';
  const summary = '交差点を押すと工事中に切り替わります。表の各マスは、上のマスと左のマスを足した道順の数です。';
  // Keep the same buttons through keyboard input, resizes and theme changes.
  // Replacing a focused button also loses a pending Space keyup.
  const grid = document.createElement('div');
  const buttons = map.map((row, r) => row.map((_, c) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.disabled = r === 0 && c === 0;
    button.addEventListener('click', () => {
      map[r]![c] = map[r]![c] === '#' ? '.' : '#';
      focus = [r, c];
      view.redraw();
    });
    grid.append(button);
    return button;
  }));
  const view = panel(el, ctx, title, summary, (stage, width) => {
    const table = m.routeTable(map.map((line) => line.join('')));
    const { size, gap, large, scrolls } = m.mapCells(width, map[0]!.length, parseFloat(getComputedStyle(document.documentElement).fontSize));
    // 最小のマスでも入りきらないときだけ、縮めずに表の中で横へ動かす
    stage.style.cssText = scrolls ? 'overflow-x:auto;padding-block:4px;' : '';
    if (!grid.parentElement) stage.append(grid);
    grid.style.cssText = `display:grid;grid-template-columns:repeat(${map[0]!.length},${size}px);grid-auto-rows:1fr;justify-content:safe center;gap:${gap}px;`;
    table.forEach((row, r) => row.forEach((cell, c) => {
      const start = r === 0 && c === 0;
      const goal = r === table.length - 1 && c === row.length - 1;
      const ready = r < filled;
      const button = buttons[r]![c]!;
      const tone: Tone = cell.blocked ? 'warning' : goal ? 'accent' : start ? 'success' : r === filled - 1 ? 'reference' : 'neutral';
      button.style.cssText = `min-height:${size}px;width:${size}px;padding:2px 0;display:grid;place-content:center;justify-items:center;border-width:${goal || start ? 3 : 1}px;border-color:${palette[tone]};background:${cell.blocked ? `repeating-linear-gradient(45deg, ${tint('warning', 30)} 0 6px, ${tint('warning', 10)} 6px 12px)` : tint(tone, ready ? 14 : 3)};`;
      const value = document.createElement('strong');
      value.style.cssText = `font-size:${large ? '1.15rem' : '.95rem'};white-space:nowrap;${cell.blocked ? 'letter-spacing:-.02em;' : ''}`;
      value.textContent = cell.blocked ? '工事' : ready ? String(cell.value) : '?';
      button.replaceChildren(value);
      if (start || goal) {
        const name = document.createElement('span');
        name.style.cssText = 'font-size:.75rem;line-height:1;white-space:nowrap;';
        name.textContent = start ? '家' : '学校';
        button.append(name);
      }
      button.setAttribute('aria-label', `${r + 1} 行 ${c + 1} 列。${cell.blocked ? '工事中' : ready ? `道順 ${cell.value} 通り` : 'まだ埋めていない'}。${start ? '家なので変えられません' : '押すと工事中を切り替えます'}`);
      button.setAttribute('aria-pressed', String(cell.blocked));
      if (start) button.style.opacity = '1';
    }));
    const [r, c] = focus;
    const cell = table[r]![c]!;
    const goal = table.at(-1)!.at(-1)!;
    const formula = cell.blocked ? `${r + 1} 行 ${c + 1} 列は工事中なので 0 通りです。`
      : r >= filled ? `${r + 1} 行 ${c + 1} 列は、まだ埋めていません。`
        : `${r + 1} 行 ${c + 1} 列は、上 ${cell.fromUp} + 左 ${cell.fromLeft} = ${cell.value} 通りです。`;
    return `${filled === table.length ? `学校まで ${goal.value} 通りです。` : `上から ${filled} 行目まで埋めました。次の行は、この行があれば計算できます。`}${formula}`;
  }, { reuse: true });
  const range = document.createElement('label');
  range.className = 'viz-field';
  range.append('埋めた行 ');
  const slider = document.createElement('input');
  slider.type = 'range';
  slider.min = '1';
  slider.max = String(map.length);
  slider.value = String(filled);
  slider.addEventListener('input', () => { filled = Number(slider.value); view.redraw(); });
  range.append(slider);
  view.inputs.append(range, press('地図を元に戻す', '最初の地図に戻す', () => {
    map = original.map((line) => [...line]);
    focus = [map.length - 1, map[0]!.length - 1];
    view.redraw();
  }));
  view.redraw();
  return view.cleanup;
};

export const figures: Record<string, Mount> = {
  growth, handshake, birthday, search, boundary, sort, stable, divide, bias, calls, routes,
};
