// ゲームプログラミングのパターン 第19回(サービスロケーター)の図です。
// 数はすべて service-locator-model.ts で、ページの C# の例(code/game-patterns/19-service-locator)と同じ手順で求めます。
//   desk     locator.cs の案内所。登録してから、岩・急流・ゴールが今の振動係を聞いて頼む。スライダーで登録する係を変える
//   missing  missing.cs(mode: stop)の登録し忘れと、null-object.cs(mode: null)の何もしない代役
//   wrap     logged.cs(mode: log)の記録係で包む形と、test.cs(mode: test)の書き留める係への差し替え
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, badge, box, chips, el, kindOf, list, root, row, slider } from './gp-lib';
import { logEntries, providers, riverEvents, riverLines, strengths, type ProviderId } from './service-locator-model';

const kinds = ['desk', 'missing', 'wrap'] as const;
type Kind = (typeof kinds)[number];

const eventBox = (index: number, done: boolean) => {
  const callers = box('頼む側', { sub: '岩・急流・ゴール' });
  callers.append(list(riverEvents.map((event, i) => ({
    text: `${event.className}: Shake(${event.strength})`,
    active: !done && i === index,
    tone: i < index || done ? 'muted' as const : undefined,
  })), '頼む側'));
  return callers;
};

// ---- desk --------------------------------------------------------------------------------------------

const deskChoices: ProviderId[] = ['pad', 'screen', 'none'];

function deskNotes(provider: ProviderId) {
  const lines = riverLines(provider);
  const { className, name } = providers[provider];
  return [
    `はじめに、案内所 Services へ Services.Provide(new ${className}()) で振動係を登録します。担当は「${name}」です。`,
    ...riverEvents.map((event, i) => `${event.className} は案内所に「今の振動係は?」と聞き(Services.Rumble)、${className} に Shake(${event.strength}) を頼みます。${lines[i]!.trim()}。`),
    `頼む側の 3 つのクラスは、IRumble という約束しか知りません。担当を変えるときに書き換えるのは、登録する 1 行だけです。`,
  ];
}

function renderDesk(stage: HTMLElement, index: number, provider: ProviderId) {
  const view = root(stage);
  const lines = riverLines(provider);
  const at = Math.min(Math.max(index - 1, -1), riverEvents.length - 1);
  const done = index > riverEvents.length;
  const desk = box('案内所 Services', { active: index === 0 || (!done && at >= 0), tone: 'value', sub: 'Rumble を聞かれたら返す' });
  desk.append(el('div', 'gpv-big', `Rumble → ${providers[provider].className}`));
  const helper = box(`振動係: ${providers[provider].name}`, { active: !done && at >= 0, sub: `${providers[provider].className} : IRumble` });
  helper.append(list(lines.slice(0, at + 1).map((line, i) => ({ text: line.trim(), active: i === at && !done })), '振動係がしたこと'));
  if (at < 0) helper.append(el('div', 'gpv-sub', '(まだ頼まれていない)'));
  view.append(row(eventBox(at, done || at < 0), desk, helper));
  view.append(arrow(index === 0 ? `Services.Provide(new ${providers[provider].className}())` : done ? '担当を変えるのは、登録の 1 行だけ' : `${riverEvents[at]!.className} → Services.Rumble → ${providers[provider].className}`));
  view.append(chips(badge(`登録した係: ${providers[provider].className}`, 'value'), badge(done ? '3 回頼んだ後' : index === 0 ? '登録' : `${at + 1} 回目の頼み`, 'accent')));
}

// ---- missing -----------------------------------------------------------------------------------------

type MissingMode = 'stop' | 'null';

function missingNotes(mode: MissingMode) {
  const lines = riverLines(mode === 'stop' ? null : 'none');
  if (mode === 'stop') {
    return [
      '振動係を登録しないで始めます。コンパイルは通ります。',
      `Rock が案内所に振動係を聞くと、まだ誰もいません。Services.Rumble は例外を投げ、${lines[0]!.trim()}。`,
      '登録し忘れは、動かして、はじめて頼んだときまで分かりません。急流とゴールには進めませんでした。',
    ];
  }
  return [
    '案内所に、はじめから「何もしない代役」NoRumble を入れておきます。登録しないで始めます。',
    ...riverEvents.map((event, i) => `${event.className} の Shake(${event.strength}) は NoRumble が受けます。${lines[i]!.trim()}。ゲームは止まりません。`),
    `何もしない代役が受けた頼みは ${strengths().length} 回。登録し忘れに気付けるよう、受けた回数を数えておきます。`,
  ];
}

function renderMissing(stage: HTMLElement, index: number, mode: MissingMode) {
  const view = root(stage);
  const stop = mode === 'stop';
  const lines = riverLines(stop ? null : 'none');
  const count = Math.min(index, lines.length);
  const done = index > lines.length;
  const desk = box('案内所 Services', { tone: stop ? 'warning' : 'value', sub: stop ? '誰も登録されていない' : 'はじめから NoRumble' });
  desk.append(el('div', 'gpv-big', stop ? 'Rumble → (なし)' : 'Rumble → NoRumble'));
  const result = box(stop ? 'ゲーム' : '何もしない代役 NoRumble', { tone: stop && count > 0 ? 'warning' : undefined, active: !done && count > 0 });
  result.append(count > 0
    ? list(lines.slice(0, count).map((line) => ({ text: line.trim(), tone: stop ? 'warning' as const : undefined })), '起きたこと')
    : el('div', 'gpv-sub', '(まだ始まっていない)'));
  view.append(row(eventBox(stop ? Math.min(count, 1) - 1 : count - 1, done || count === 0), desk, result));
  view.append(arrow(stop ? (count > 0 ? '頼んだ所で止まる' : '登録を忘れて始める') : count > 0 ? '頼む側は気付かずに進む' : '登録を忘れて始める'));
  view.append(chips(
    badge(stop ? `進めた出来事 0/${riverEvents.length}` : `進めた出来事 ${count}/${riverEvents.length}`, stop ? 'warning' : 'value'),
    ...(stop ? [] : [badge(`NoRumble が受けた頼み ${count} 回`, 'neutral')]),
  ));
}

// ---- wrap --------------------------------------------------------------------------------------------

type WrapMode = 'log' | 'test';

function wrapNotes(mode: WrapMode) {
  if (mode === 'log') {
    const lines = riverLines('pad');
    const log = logEntries();
    return [
      '今の振動係 PadRumble を、記録係 LoggedRumble で包みます。Services.Provide(new LoggedRumble(Services.Rumble)) で登録し直します。',
      ...riverEvents.map((event, i) => `${event.className} の頼みは、まず LoggedRumble が受けて「${log[i]}」と記録し、中の PadRumble にそのまま渡します。${lines[i]!.trim()}。`),
      `記録は ${log.join('・')}。頼む側も PadRumble も、書き換えていません。`,
    ];
  }
  const written = strengths();
  return [
    'テストでは、振動係を「頼まれた強さを書き留めるだけの係」RecordingRumble に差し替えます。本物のコントローラーは要りません。',
    ...riverEvents.map((event, i) => `${event.className} の Shake(${event.strength}) を書き留めました。ここまで ${written.slice(0, i + 1).join(', ')}。`),
    `書き留めた強さ ${written.join(', ')} が、決まり「岩 3・急流 1・ゴール 5」と同じなので合格です。`,
  ];
}

function renderWrap(stage: HTMLElement, index: number, mode: WrapMode) {
  const view = root(stage);
  const count = Math.min(index, riverEvents.length);
  const done = index > riverEvents.length;
  const current = count > 0 && !done ? riverEvents[count - 1] : undefined;
  if (mode === 'log') {
    const outer = box('LoggedRumble', { tone: 'value', active: !!current, sub: '記録してから中へ渡す' });
    outer.append(list(logEntries().slice(0, count).map((entry, i) => ({ text: entry, active: i === count - 1 && !done })), '記録'));
    if (!count) outer.append(el('div', 'gpv-sub', '(まだ記録がない)'));
    const inner = box('中の PadRumble', { active: !!current, sub: 'いつもどおり震わせる' });
    inner.append(el('div', 'gpv-big', current ? providers.pad.answer(current.strength) : '—'));
    view.append(row(eventBox(count - 1, done || count === 0), outer, inner));
    view.append(arrow(current ? `Shake(${current.strength}) → LoggedRumble → PadRumble` : 'Services.Provide(new LoggedRumble(Services.Rumble))'));
    view.append(chips(badge(`記録 ${count} 行`, 'value'), badge('頼む側の書き換え 0 か所', 'accent')));
    return;
  }
  const written = strengths().slice(0, count);
  const recorder = box('RecordingRumble', { tone: 'value', active: !!current, sub: 'Strengths に書き留める' });
  recorder.append(el('div', 'gpv-big', written.length ? written.join(', ') : '—'));
  const check = box('テスト', { tone: done ? 'value' : undefined, sub: '決まり: 3, 1, 5' });
  check.append(el('div', 'gpv-big', done ? (written.join(', ') === '3, 1, 5' ? '合格' : '不合格') : 'まだ'));
  view.append(row(eventBox(count - 1, done || count === 0), recorder, check));
  view.append(arrow(current ? `Shake(${current.strength}) を書き留める` : done ? '書き留めた強さと決まりを比べる' : 'Services.Provide(recorder)'));
  view.append(chips(badge(`書き留めた ${written.length} 回`, 'value'), badge('コントローラー 不要', 'accent')));
}

// ---- module ------------------------------------------------------------------------------------------

const titles: Record<Kind, string> = {
  desk: '案内所に聞いて頼む',
  missing: '登録がないとき',
  wrap: '代役を入れる',
};

export default {
  title: 'サービスロケーターの図',
  summary: '川下りのゲームで、岩・急流・ゴールが案内所に今の振動係を聞いて頼む様子を確かめます。登録し忘れると頼んだ所で止まること、何もしない代役を入れておくと止まらないこと、記録係で包む形とテストで書き留める係に差し替える形も、ページの C# の例と同じ値で確かめます。',
  mount(host, ctx, props = {}) {
    const kind = kindOf(kinds, props.kind, 'desk');
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    let setup: ((controls: HTMLElement, reset: () => void) => void) | undefined;
    switch (kind) {
      case 'desk': {
        const state = { provider: 'pad' as ProviderId };
        notes = () => deskNotes(state.provider);
        render = (stage, step) => renderDesk(stage, step, state.provider);
        setup = (controls, reset) => slider(controls, '登録する係', 0, deskChoices.length - 1, 1, 0,
          (value) => providers[deskChoices[value]!].name, (value) => {
            state.provider = deskChoices[value]!;
            reset();
          });
        break;
      }
      case 'missing': {
        const mode = kindOf(['stop', 'null'] as const, props.mode, 'null');
        notes = () => missingNotes(mode);
        render = (stage, step) => renderMissing(stage, step, mode);
        break;
      }
      case 'wrap': {
        const mode = kindOf(['log', 'test'] as const, props.mode, 'log');
        notes = () => wrapNotes(mode);
        render = (stage, step) => renderWrap(stage, step, mode);
        break;
      }
    }
    const summary = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    const title = typeof props.title === 'string' ? props.title : titles[kind];
    return mountPlayer(host, ctx, { title, summary, steps: notes, setup, render });
  },
} satisfies VizModule;
