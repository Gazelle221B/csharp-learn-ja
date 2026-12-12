// ゲームプログラミングのパターン 第4回(コマンド)の図です。
// 数はすべて command-model.ts で、ページの C# の例(code/game-patterns/04-command)と同じ手順で求めます。
//   bindings  hardwired.cs(mode: hardwired)と command.cs の、キーから命令を選ぶ様子
//   history   undo-redo.cs の、した命令の山と取り消した命令の山
//   replay    replay.cs の、記録した命令を新しい花壇で出し直す様子
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, badge, box, cells, chips, el, kindOf, list, root, row } from './gp-lib';
import {
  bindingTrace, className, commandLabel, drawGarden, firstInput, newGarden, plotCount, rebinds, replayInput, replayTrace,
  secondInput, undoInput, undoTrace, type Garden,
} from './command-model';

const kinds = ['bindings', 'history', 'replay'] as const;
type Kind = (typeof kinds)[number];

/** 花壇の 6 区画を升で描きます。庭師のいる区画に印を付けます。 */
function gardenCells(garden: Garden, label: string, warn = false) {
  return cells(plotCount, (i) => {
    const plot = garden.plots[i]!;
    return {
      text: plot === '.' ? '' : plot,
      on: plot !== '.',
      tone: warn && i === garden.position ? 'warning' : plot === 'y' ? 'value' : undefined,
      focus: i === garden.position,
    };
  }, `${label} ${drawGarden(garden)}`);
}

function parseGarden(line: string): Garden {
  const plots: string[] = [];
  let position = 0;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === '[') {
      position = plots.length;
      plots.push(line[i + 1]!);
      i += 2;
    } else {
      plots.push(line[i]!);
    }
  }
  return { plots, position };
}

// ---- bindings ----------------------------------------------------------------------------------------

function bindingNotes(hardwired: boolean) {
  const steps = bindingTrace(hardwired);
  const notes = [hardwired
    ? `花壇は 6 つの区画で、[ ] が庭師のいる所です。1 人目は ${[...firstInput].join('・')} を押します。どのキーで何をするかは、switch の中に書き込まれています。`
    : `したいことを命令のオブジェクトにして、辞書 keys に「キー → 命令」で入れておきます。1 人目は ${[...firstInput].join('・')} を押します。`];
  steps.forEach((step, index) => {
    if (!hardwired && index === firstInput.length) {
      notes.push(`2 人目のために、Rebind で ${rebinds.map(([from, to]) => `${from} → ${to}`).join('、')} と付け替えます。動かすのは辞書の中身だけで、命令のオブジェクトも Play も変わりません。`);
    }
    notes.push(step.command
      ? `${step.player} 人目が ${step.key} を押しました。${hardwired ? 'switch の case' : '辞書'}から「${commandLabel(step.command)}」を選んで実行し、花壇は ${step.line} になりました。`
      : `${step.player} 人目が ${step.key} を押しました。switch に ${step.key} の case がないので、何も起きません。2 人目に合わせるには、switch を書き換えるしかありません。`);
  });
  return notes;
}

function renderBindings(stage: HTMLElement, index: number, hardwired: boolean) {
  const view = root(stage);
  const steps = bindingTrace(hardwired);
  // 付け替えの段(命令の段の間に 1 つ入る)を除いて、何回押したかを数えます。
  const rebindAt = hardwired ? Infinity : firstInput.length + 1;
  const pressed = index === 0 ? 0 : index >= rebindAt ? index - 1 : index;
  const rebinding = index === rebindAt;
  const step = pressed > 0 && !rebinding ? steps[pressed - 1] : undefined;
  const keys = rebinding ? bindingTrace(hardwired)[firstInput.length]!.keys : (step ?? steps[Math.max(pressed - 1, 0)]!).keys;
  const table = box(hardwired ? 'switch の case(書き込み済み)' : '辞書 keys(キー → 命令)', {
    active: rebinding, tone: step && !step.command ? 'warning' : undefined,
    sub: rebinding ? '付け替えた' : hardwired ? '変えるには、コードを書き直す' : '中身を入れ替えられる',
  });
  table.append(list(keys.map(([key, command]) => ({
    text: `${key} → ${hardwired ? commandLabel(command) : className(command)}`,
    active: !!step?.command && step.key === key,
    tone: rebinding && rebinds.some(([, to]) => to === key) ? 'value' : undefined,
  })), hardwired ? 'switch の case' : '辞書 keys'));
  const line = step?.line ?? (pressed > 0 ? steps.slice(0, pressed).reverse().find((s) => s.line)?.line : undefined);
  const garden = line ? parseGarden(line) : newGarden();
  const plot = box('花壇', { active: !!step?.command, tone: step && !step.command ? 'warning' : 'value', sub: step ? `${step.player} 人目が ${step.key} を押した` : rebinding ? '花壇はそのまま' : 'まだ何も押していない' });
  plot.append(gardenCells(garden, '花壇'));
  plot.append(el('div', 'gpv-big', step ? (step.command ? commandLabel(step.command) : '割り当てがない') : '—'));
  view.append(row(table, plot));
  const inputs = [...firstInput].map((key, i) => badge(`1 人目 ${key}`, pressed === i + 1 && !rebinding ? 'accent' : 'neutral'));
  inputs.push(...[...secondInput].map((key, i) => badge(`2 人目 ${key}`, pressed === firstInput.length + i + 1 && !rebinding ? (step?.command ? 'accent' : 'warning') : 'neutral')));
  view.append(chips(...inputs));
}

// ---- history -----------------------------------------------------------------------------------------

const actionText = { do: 'する', undo: '取り消す', redo: 'やり直す', none: '何もしない' } as const;

function historyNotes() {
  const steps = undoTrace();
  return [
    `命令ごとに「する前の様子」を覚えさせ、した命令を山 done に積みます。z で取り消し、x でやり直します。押すキーは ${[...undoInput].join('・')} です。`,
    ...steps.map((step, i) => {
      if (step.action === 'undo') return `z: done のいちばん上「${step.moved}」を取り出して取り消し、undone に積みます。花壇は ${step.line} に戻りました。`;
      if (step.action === 'redo') return `x: undone のいちばん上を取り出して、もう一度します。done に戻り、花壇は ${step.line} です。`;
      const cleared = i > 0 && steps[i - 1]!.undone.length > 0;
      return `${step.key}: 新しい命令「${step.moved}」をして done に積みます。${cleared ? '新しい命令をしたので、やり直しの山 undone は空にします。' : ''}花壇は ${step.line} です。`;
    }),
  ];
}

function renderHistory(stage: HTMLElement, index: number) {
  const view = root(stage);
  const steps = undoTrace();
  const step = index > 0 ? steps[index - 1] : undefined;
  const garden = step?.garden ?? newGarden();
  const plot = box('花壇', { active: true, tone: 'value', sub: step ? `${step.key} を押した → ${actionText[step.action]}` : 'はじめ' });
  plot.append(gardenCells(garden, '花壇'));
  view.append(plot);
  const stack = (title: string, items: string[], tone: 'value' | undefined, active: boolean) => {
    const card = box(title, { active, tone, sub: `${items.length} 個(上がいちばん新しい)` });
    card.append(items.length
      ? list([...items].reverse().map((text, i) => ({ text, active: active && i === 0 })), title)
      : el('div', 'gpv-sub', '(空)'));
    return card;
  };
  view.append(row(
    stack('した命令 done', step?.done ?? [], 'value', step?.action === 'do' || step?.action === 'redo'),
    stack('取り消した命令 undone', step?.undone ?? [], undefined, step?.action === 'undo'),
  ));
  view.append(chips(...[...undoInput].map((key, i) => badge(key, i === index - 1 ? 'accent' : 'neutral'))));
}

// ---- replay ------------------------------------------------------------------------------------------

function replayNotes() {
  const { frames, record } = replayTrace();
  const played = frames.map((frame) => frame.command
    ? `遊ぶ ${frame.frame} フレーム目: ${frame.key} の命令「${commandLabel(frame.command)}」を実行し、フレームの番号と一緒に記録します。`
    : `遊ぶ ${frame.frame} フレーム目: 何も押していないので、記録しません。`);
  const replayed = frames.filter((frame) => frame.command).map((frame) =>
    `再生 ${frame.frame} フレーム目: キーは見ずに、記録の「${frame.frame} フレーム目 ${commandLabel(frame.command!)}」を新しい花壇で実行します。→ ${frame.replayed}`);
  return [
    `押すキーは ${[...replayInput].join('')} です(. は何も押していないフレーム)。遊んでいる間に出た命令を記録していきます。`,
    ...played,
    ...replayed,
    `記録した命令は ${record.length} 個。再生した花壇は、遊んだ花壇と同じ ${frames.at(-1)!.replayed} になりました。`,
  ];
}

function renderReplay(stage: HTMLElement, index: number) {
  const view = root(stage);
  const { frames, record } = replayTrace();
  const playing = index >= 1 && index <= frames.length;
  const replayOrder = frames.filter((frame) => frame.command);
  const replayIndex = index - frames.length; // 1 から、再生した命令の数
  const playFrame = playing ? frames[index - 1]! : index > frames.length ? frames.at(-1)! : undefined;
  const recorded = playing ? record.filter((item) => item.frame <= index) : index > frames.length ? record : [];
  const replayFrame = replayIndex >= 1 ? replayOrder[Math.min(replayIndex, replayOrder.length) - 1] : undefined;
  const played = box('遊んだ花壇', { active: playing, tone: 'value', sub: playFrame ? `${playFrame.frame} フレーム目まで` : 'はじめ' });
  played.append(gardenCells(playFrame ? parseGarden(playFrame.played) : newGarden(), '遊んだ花壇'));
  const again = box('再生した花壇', { active: replayIndex >= 1, tone: replayIndex > replayOrder.length ? 'value' : undefined, sub: replayFrame ? `${replayFrame.frame} フレーム目まで` : 'まだ再生していない' });
  again.append(gardenCells(replayFrame ? parseGarden(replayFrame.replayed) : newGarden(), '再生した花壇'));
  view.append(row(played, again));
  const log = box('記録(フレーム → 命令)', { active: playing && !!playFrame?.command, sub: `${recorded.length} 個` });
  log.append(recorded.length
    ? list(recorded.map((item, i) => ({ text: `${item.frame} フレーム目 → ${commandLabel(item.command)}`, active: (playing && item.frame === index) || (replayIndex >= 1 && i === Math.min(replayIndex, replayOrder.length) - 1 && replayIndex <= replayOrder.length) })), '記録')
    : el('div', 'gpv-sub', '(空)'));
  view.append(arrow(replayIndex >= 1 ? '記録だけを見て、同じフレームに出し直す' : '出た命令を、フレームの番号と一緒に残す'));
  view.append(log);
}

// ---- module ------------------------------------------------------------------------------------------

const titles: Record<Kind, string> = {
  bindings: 'キーから命令を選ぶ',
  history: '取り消しとやり直しの山',
  replay: '記録した命令で再生する',
};

export default {
  title: 'コマンドの図',
  summary: 'キーと命令の割り当て、した命令を積んだ山での取り消しとやり直し、記録した命令の再生を、ページの C# の例と同じ花壇で段階ごとに確かめます。',
  mount(host, ctx, props = {}) {
    const kind = kindOf(kinds, props.kind, 'bindings');
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    switch (kind) {
      case 'bindings': {
        const hardwired = props.mode === 'hardwired';
        notes = () => bindingNotes(hardwired);
        render = (stage, step) => renderBindings(stage, step, hardwired);
        break;
      }
      case 'history':
        notes = historyNotes;
        render = renderHistory;
        break;
      case 'replay':
        notes = replayNotes;
        render = renderReplay;
        break;
    }
    const summary = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    const title = typeof props.title === 'string' ? props.title : titles[kind];
    return mountPlayer(host, ctx, { title, summary, steps: notes, render });
  },
} satisfies VizModule;
