// ゲームプログラミングのパターン 第17回(空間分割)の図です。
// 数はすべて spatial-partition-model.ts で、ページの C# の例(code/game-patterns/17-spatial-partition)と同じ手順で求めます。
//   park  all.cs(mode: all)・grid.cs(省略)・edge.cs(mode: own)の公園を、子どもの位置ごとに。
//         grid ではスライダーで区画の大きさを変える(size.cs)。mode: exercise で ex2.cs の広場
//   move  move.cs の、歩いたハトの区画を移さない(mode: stay)・移す(省略)
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, badge, box, cells, chips, el, kindOf, root, slider } from './gp-lib';
import {
  findAll, findInGrid, findInOwnCell, parkSize, pigeons, pigeonsOf, pointText, radius, sizeTotals, sizes, square, steps,
  walkChild, walkTrace, type Point,
} from './spatial-partition-model';

const kinds = ['park', 'move'] as const;
type Kind = (typeof kinds)[number];

const same = (a: Point, b: Point) => a.x === b.x && a.y === b.y;
const pointsText = (list: Point[]) => (list.length ? list.map(pointText).join(' ') : 'なし');

/** 公園のマスを、行と列に並べて描きます。区画の境目に線を引きます。 */
function field(mapSize: number, size: number, cell: (point: Point) => { text?: string; on?: boolean; tone?: 'value' | 'warning'; focus?: boolean; dim?: boolean }, label: string) {
  const node = el('div', 'gpv-cells');
  node.dataset.dense = '';
  node.style.setProperty('--gpv-count', String(mapSize));
  node.setAttribute('role', 'img');
  node.setAttribute('aria-label', label);
  for (let y = 0; y < mapSize; y++) {
    for (let x = 0; x < mapSize; x++) {
      const options = cell({ x, y });
      const item = el('span', 'gpv-cell', options.text ?? '');
      if (options.on) item.dataset.on = '';
      if (options.tone) item.dataset.tone = options.tone;
      if (options.focus) item.dataset.focus = '';
      if (options.dim) item.dataset.dim = '';
      if (x % size === size - 1 && x < mapSize - 1) item.dataset.edgeRight = '';
      if (y % size === size - 1 && y < mapSize - 1) item.dataset.edgeBottom = '';
      node.append(item);
    }
  }
  return node;
}

// ---- park --------------------------------------------------------------------------------------------

type ParkMode = 'all' | 'grid' | 'own' | 'exercise';

function parkSetup(mode: ParkMode) {
  return mode === 'exercise'
    ? { birds: pigeonsOf(square), mapSize: 8, children: [{ x: 1, y: 1 }, { x: 4, y: 3 }, { x: 6, y: 6 }] }
    : { birds: pigeons, mapSize: parkSize, children: steps };
}

function query(mode: ParkMode, child: Point, size: number) {
  const { birds, mapSize } = parkSetup(mode);
  if (mode === 'all') {
    const { near, compared } = findAll(child.x, child.y, birds);
    return { near, compared, cells: [] as Point[], missed: [] as Point[] };
  }
  const grid = findInGrid(child.x, child.y, size, birds, mapSize - 1);
  if (mode === 'own') {
    const own = findInOwnCell(child.x, child.y, size, birds);
    const cellOf = (p: number) => Math.floor(p / size);
    return { near: own, compared: birds.filter((bird) => cellOf(bird.x) === cellOf(child.x) && cellOf(bird.y) === cellOf(child.y)).length,
      cells: [{ x: cellOf(child.x), y: cellOf(child.y) }], missed: grid.near.filter((bird) => !own.some((item) => same(item, bird))) };
  }
  return { near: grid.near, compared: grid.compared, cells: grid.cells, missed: [] as Point[] };
}

function parkNotes(mode: ParkMode, size: number) {
  const { birds, mapSize, children } = parkSetup(mode);
  const intro: Record<ParkMode, string> = {
    all: `公園は ${mapSize} × ${mapSize} マスで、ハトが ${birds.length} 羽います。子どもから半径 ${radius} マスまでのハトを「近いハト」とします。子どもが動くたびに、全部のハトと距離を比べます。`,
    grid: `公園を ${size} × ${size} マスの区画に分け、ハトを区画ごとの一覧に入れておきます。子どもの周り(半径 ${radius} の四角)に重なる区画の一覧だけを調べます。`,
    own: `区画の大きさは ${size} マスです。子どものいる区画 1 つだけを調べると、どうなるかを見ます。`,
    exercise: `広場は 8 × 8 マスで、ハトが ${birds.length} 羽います。4 × 4 マスの区画に分け、子どもの周り(半径 ${radius} の四角)に重なる区画だけを調べます。四角は広場の外にはみ出さないように 0〜7 に収めます。`,
  };
  let total = 0;
  return [
    intro[mode],
    ...children.map((child, i) => {
      const result = query(mode, child, size);
      total += result.compared;
      const where = mode === 'all' ? '' : `調べた区画は ${result.cells.length} つで、`;
      const missed = mode === 'own' ? (result.missed.length ? `隣の区画にいる ${pointsText(result.missed)} を見落としました。` : '見落としはありません。') : '';
      return `${mode === 'exercise' ? '' : `${i + 1} フレーム目: `}子ども ${pointText(child)}。${where}比べたハトは ${result.compared} 羽。近いハトは ${pointsText(result.near)}。${missed}`;
    }),
    mode === 'grid'
      ? (() => {
        const totals = sizeTotals(size);
        return `区画の大きさ ${size} では、4 フレームで調べた区画 ${totals.cells}、比べたハト ${totals.compared} 羽、見つけたハト ${totals.found} 羽。全部と比べると ${steps.length * pigeons.length} 羽です。`;
      })()
      : mode === 'all' ? `4 フレームで、比べたハトは ${steps.length * pigeons.length} 羽です。` : mode === 'own' ? `見落としたハトは ${children.reduce((sum, child) => sum + query(mode, child, size).missed.length, 0)} 羽です。` : `調べた区画は合わせて ${children.reduce((sum, child) => sum + query(mode, child, size).cells.length, 0)} つでした。`,
  ];
}

function renderPark(stage: HTMLElement, index: number, mode: ParkMode, size: number) {
  const view = root(stage);
  const { birds, mapSize, children } = parkSetup(mode);
  const child = index > 0 && index <= children.length ? children[index - 1] : undefined;
  const result = child ? query(mode, child, size) : undefined;
  const inChecked = (point: Point) => mode === 'all' || !!result?.cells.some((cell) => cell.x === Math.floor(point.x / size) && cell.y === Math.floor(point.y / size));
  view.append(field(mapSize, mode === 'all' ? mapSize : size, (point) => {
    if (child && same(point, child)) return { text: '子', focus: true, tone: 'value' };
    const bird = birds.some((item) => same(item, point));
    const checked = !!child && inChecked(point);
    if (!bird) return { dim: !!child && !checked };
    if (!child) return { text: 'h' };
    if (result!.near.some((item) => same(item, point))) return { text: 'h', tone: 'value', on: true };
    if (result!.missed.some((item) => same(item, point))) return { text: 'h', tone: 'warning' };
    return { text: 'h', on: checked, dim: !checked };
  }, `${mapSize} × ${mapSize} マスの公園。h がハト、子 が子ども`));
  if (child) {
    view.append(chips(
      badge(`子ども ${pointText(child)}`, 'accent'),
      ...(mode === 'all' ? [] : [badge(`調べた区画 ${result!.cells.length}`, 'neutral')]),
      badge(`比べた ${result!.compared} 羽`, 'warning'),
      badge(`近いハト ${result!.near.length} 羽`, 'value'),
      ...(mode === 'own' && result!.missed.length ? [badge(`見落とし ${result!.missed.length} 羽`, 'warning')] : []),
    ));
  } else if (index > children.length) {
    const compared = children.reduce((sum, item) => sum + query(mode, item, size).compared, 0);
    view.append(chips(badge(`比べた合計 ${compared} 羽`, 'warning'), badge(mode === 'grid' ? `区画の大きさ ${size}` : `${children.length} 回`, 'neutral')));
  } else {
    view.append(chips(badge(`ハト ${birds.length} 羽`, 'neutral'), ...(mode === 'all' ? [] : [badge(`区画 ${size} × ${size} マス`, 'neutral')])));
  }
}

// ---- move --------------------------------------------------------------------------------------------

function moveNotes(update: boolean) {
  const trace = walkTrace(update);
  return [
    `区画は 4 × 4 マスです。子ども ${pointText(walkChild)} は立ったまま、ハトが (15, 1) から 1 フレームに 3 マスずつ左へ歩きます。歩いたとき、ハトの入っている区画の一覧を${update ? '移します' : '移しません'}。`,
    ...trace.map(({ frame, walker, cell, listCell, near }) => `${frame} フレーム目: ハトは ${pointText(walker)} で、区画 ${pointText(cell)} にいます。入っている一覧は区画 ${pointText(listCell)} です。${same(cell, listCell) ? '' : '一覧が古いままです。'}子どもの周りの区画を調べると、近いハトは ${pointsText(near)}。${!update && frame === trace.length ? 'ハトはすぐ近くにいるのに、見つかりません。' : ''}`),
  ];
}

function renderMove(stage: HTMLElement, index: number, update: boolean) {
  const view = root(stage);
  const trace = walkTrace(update);
  const frame = index > 0 ? trace[index - 1] : undefined;
  const walker = frame?.walker ?? { x: 15, y: 1 };
  const listCell = frame?.listCell ?? { x: 3, y: 0 };
  const visited = findInGrid(walkChild.x, walkChild.y, 4, []).cells;
  const regions = el('div', 'gpv-row');
  const grid = cells(16, (i) => {
    const cell = { x: i % 4, y: Math.floor(i / 4) };
    const hasWalker = Math.floor(walker.x / 4) === cell.x && Math.floor(walker.y / 4) === cell.y;
    const hasList = same(cell, listCell);
    const hasChild = Math.floor(walkChild.x / 4) === cell.x && Math.floor(walkChild.y / 4) === cell.y;
    const text = [hasWalker ? 'h' : '', hasList ? '一覧' : '', hasChild ? '子' : ''].filter(Boolean).join('');
    return { text, on: visited.some((item) => same(item, cell)), tone: hasList && !hasWalker ? 'warning' : hasList ? 'value' : undefined, focus: hasWalker };
  }, '4 × 4 の区画。h はハトのいる区画、一覧 はハトが入っている一覧の区画、子 は子どもの区画');
  grid.style.setProperty('--gpv-count', '4');
  grid.style.maxWidth = '16rem';
  const legendBox = box('区画の見方', { sub: '塗った区画を調べる' });
  legendBox.append(el('div', 'gpv-sub', `h: ハトがいる区画\n一覧: ハトが入っている一覧\n子: 子ども ${pointText(walkChild)} の区画`));
  legendBox.lastElementChild!.classList.add('gpv-pic');
  regions.append(grid, legendBox);
  view.append(regions);
  view.append(arrow(frame ? `ハト ${pointText(walker)}・近いハト ${pointsText(frame.near)}` : 'ハトは (15, 1) から左へ歩く'));
  view.append(chips(badge(frame ? `${frame.frame} フレーム目` : 'はじめ', 'accent'), badge(`一覧 ${pointText(listCell)}`, frame && !same(frame.cell, listCell) ? 'warning' : 'value')));
}

// ---- module ------------------------------------------------------------------------------------------

const titles: Record<Kind, string> = {
  park: '近いハトを探す',
  move: '歩いたハトの区画',
};

export default {
  title: '空間分割の図',
  summary: '公園のハトから、子どもの近くにいるハトを探します。全部と比べる場合と、区画に分けて周りの区画だけを調べる場合、自分の区画だけを調べて見落とす場合、区画の大きさを変えた場合、歩いたハトの区画を移す場合を、ページの C# の例と同じ公園で確かめます。',
  mount(host, ctx, props = {}) {
    const kind = kindOf(kinds, props.kind, 'park');
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    let setup: ((controls: HTMLElement, reset: () => void) => void) | undefined;
    switch (kind) {
      case 'park': {
        const mode = kindOf(['all', 'grid', 'own', 'exercise'] as const, props.mode, 'grid');
        const state = { size: 4 };
        notes = () => parkNotes(mode, state.size);
        render = (stage, step) => renderPark(stage, step, mode, state.size);
        if (mode === 'grid') {
          setup = (controls, reset) => slider(controls, '区画の大きさ', 0, sizes.length - 1, 1, sizes.indexOf(state.size), (value) => `${sizes[value]} マス`, (value) => {
            state.size = sizes[value]!;
            reset();
          });
        }
        break;
      }
      case 'move': {
        const update = props.mode !== 'stay';
        notes = () => moveNotes(update);
        render = (stage, step) => renderMove(stage, step, update);
        break;
      }
    }
    const summary = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    const title = typeof props.title === 'string' ? props.title : titles[kind];
    return mountPlayer(host, ctx, { title, summary, steps: notes, setup, render });
  },
} satisfies VizModule;


