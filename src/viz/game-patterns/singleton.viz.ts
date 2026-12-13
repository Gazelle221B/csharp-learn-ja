// ゲームプログラミングのパターン 第18回(シングルトン)の図です。
// 数はすべて singleton-model.ts で、ページの C# の例(code/game-patterns/18-singleton)と同じ手順で求めます。
//   book     two-books.cs(mode: two)と singleton.cs(mode: one)の予約を 1 つずつ。予約帳の中身を並べる
//   writers  anywhere.cs のまき置き場を、書き換え 1 回ずつ。誰が書いたかは記録に残らない
//   dice     dice.cs の 1 つのさいころを振る順。スライダーで見回りが振る回数を 0〜3 に変える
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, badge, box, cells, chips, el, kindOf, list, root, row, slider } from './gp-lib';
import {
  bookLine, bookTrace, diceTrace, expectedLogs, faces, rollLine, startLogs, woodClasses, woodTrace, type BookMode,
} from './singleton-model';

const kinds = ['book', 'writers', 'dice'] as const;
type Kind = (typeof kinds)[number];

// ---- book --------------------------------------------------------------------------------------------

function bookNotes(mode: BookMode) {
  const { steps, made } = bookTrace(mode);
  const first = mode === 'two'
    ? '受付と売店が、それぞれ new SiteBook() で自分の予約帳を作りました。予約帳は 2 冊です。'
    : '予約帳は SiteBook.Instance の 1 冊だけです。受付も売店も、同じ 1 冊に書きます。';
  return [first, ...steps.map((step, i) => {
    const which = mode === 'two' ? `${step.booking.who}の予約帳を見ます。` : '同じ 1 冊を見ます。';
    const why = step.ok ? '区画が空いていたので書きました。' : `区画 ${step.booking.site} には、もう ${steps[0]!.booking.guest} が書いてあります。`;
    return `${i + 1} 件目 ${bookLine(step)}。${which}${why}`;
  }), mode === 'two'
    ? `予約帳を作った数は ${made}。区画 3 を 2 組に貸してしまいました。`
    : `予約帳を作った数は ${made}。区画 3 を貸したのは 1 組だけです。`];
}

function renderBook(stage: HTMLElement, index: number, mode: BookMode) {
  const view = root(stage);
  const { steps, made } = bookTrace(mode);
  const at = Math.min(index, steps.length);
  const step = at > 0 ? steps[at - 1] : undefined;
  const books = step?.books ?? bookTrace(mode).steps[0]!.books.map((book) => ({ ...book, guests: [] as [number, string][] }));
  const desk = box(step ? `${step.booking.who}が受けた` : '受付と売店', { active: !!step && index <= steps.length, sub: step ? `区画 ${step.booking.site} に ${step.booking.guest}` : 'お客さんの予約を受ける' });
  desk.append(el('div', 'gpv-big', step ? (step.ok ? '予約できた' : 'もう埋まっている') : '—'));
  const bookBoxes = books.map((book, i) => {
    const touched = !!step && index <= steps.length && (mode === 'one' || (i === 0) === (step.booking.who === '受付'));
    const doubled = mode === 'two' && books.every((other) => other.guests.some(([site]) => site === 3));
    const item = box(book.name, { active: touched, tone: doubled ? 'warning' : 'value' });
    item.append(book.guests.length
      ? list(book.guests.map(([site, guest]) => ({ text: `区画 ${site}: ${guest}`, tone: doubled && site === 3 ? 'warning' as const : undefined })), book.name)
      : el('div', 'gpv-sub', '(まだ何も書いていない)'));
    return item;
  });
  view.append(row(desk, ...bookBoxes));
  const guestsAt3 = books.flatMap((book) => book.guests.filter(([site]) => site === 3)).length;
  view.append(chips(
    badge(`予約帳 ${made} 冊`, mode === 'two' ? 'warning' : 'value'),
    badge(`区画 3 を貸した組 ${guestsAt3}`, guestsAt3 > 1 ? 'warning' : 'value'),
    badge(index > steps.length ? '3 件の後' : step ? `${at} 件目` : 'はじめ', 'accent'),
  ));
}

// ---- writers -----------------------------------------------------------------------------------------

function writerNotes() {
  const { changes, ends } = woodTrace();
  return [
    `まき置き場は Woodpile.Instance の 1 つだけで、はじめは ${startLogs} 本です。毎晩、見回り +3・焚き火 -2・料理 -1 なので、数は変わらないはずです。2 晩目は子ども会が 4 本使います。`,
    ...changes.map((change, i) => {
      const end = i === changes.length - 1 || changes[i + 1]!.night !== change.night;
      const night = change.night;
      const wrong = end && ends[night - 1] !== expectedLogs[night - 1];
      return `${night} 晩目、${change.who}が ${change.code}。まきは ${change.value} 本になりました。記録には ${change.value} という数だけが残り、誰が書いたかは残りません。`
        + (end ? `${night} 晩目の終わりは ${ends[night - 1]} 本${wrong ? `で、思っていた ${expectedLogs[night - 1]} 本と違います。` : 'で、思っていたとおりです。'}` : '');
    }),
    `数を変えられるのは、Woodpile.Instance を書いている所すべてです。この例では ${woodClasses.length} つのクラスがあり、どれが変えたかは、コードを全部読まないと分かりません。犯人は子ども会の Logs = 4(-= 4 のつもり)でした。`,
  ];
}

function renderWriters(stage: HTMLElement, index: number) {
  const view = root(stage);
  const { changes, ends } = woodTrace();
  const at = Math.min(index, changes.length);
  const change = at > 0 ? changes[at - 1] : undefined;
  const done = index > changes.length;
  // その晩の最後の書き換えまで進んだ晩だけ、終わりの数を見せます。
  const finished = ends.map((_, i) => changes.filter((item) => item.night === i + 1).length + changes.filter((item) => item.night <= i).length <= at);
  const wrongNow = !!change && finished[change.night - 1]! && ends[change.night - 1] !== expectedLogs[change.night - 1];
  const writers = ['見回り', '焚き火', '料理', '子ども会'];
  const who = box('Woodpile.Instance を書く所', { sub: `${woodClasses.length} つのクラス`, tone: done ? 'warning' : undefined });
  who.append(list(writers.map((name) => ({
    text: `${name}${done && name === '子ども会' ? '(Logs = 4)' : ''}`,
    active: !done && change?.who === name,
    tone: done && name === '子ども会' ? 'warning' as const : undefined,
  })), '書き換える所'));
  const pile = box('まき置き場', { tone: wrongNow ? 'warning' : 'value', active: !!change && !done });
  pile.append(el('div', 'gpv-big', `${change ? change.value : startLogs} 本`));
  pile.append(el('div', 'gpv-sub', change ? `${change.night} 晩目・${done ? '最後' : change.code}` : 'はじめ'));
  const history = box('記録 History', { sub: '数だけが残る' });
  const night = change?.night ?? 1;
  history.append(el('div', 'gpv-big', changes.filter((item, i) => item.night === night && i < at).map((item) => String(item.value)).join(' → ') || '—'));
  view.append(row(who, pile, history));
  view.append(arrow(done ? '誰が変えたかは、書く所を全部読まないと分からない' : change ? `${change.who}: ${change.code}` : '↓ どこからでも書き換えられる'));
  view.append(chips(...ends.map((logs, i) => badge(`${i + 1} 晩目 ${finished[i] ? `${logs} 本` : '—'}(思っていた ${expectedLogs[i]})`,
    finished[i] ? (logs === expectedLogs[i] ? 'value' : 'warning') : 'neutral'))));
}

// ---- dice --------------------------------------------------------------------------------------------

function diceNotes(patrol: number) {
  const { rolls, total } = diceTrace(patrol);
  const wins = rolls.filter((roll) => roll.who === 'くじ' && roll.result === '当たり').map((roll) => roll.name);
  return [
    `さいころは Dice.Instance の 1 つだけで、目は ${faces.join('・')} の順に出ます。くじは 6 で当たりです。くじを 2 回引いた後、見回りが道を決めるのに ${patrol} 回振ります。`,
    ...rolls.map((roll, i) => `${i + 1} 回目に振ったのは${roll.who === 'くじ' ? 'くじ' : '見回り'}。${rollLine(roll)}。`),
    `振った回数は ${total}。当たりは${wins.length ? ` ${wins.join('・')}` : 'なし'}です。見回りが振った回数で、くじの当たる回が変わります。くじだけを確かめたいテストでも、目を選べません。`,
  ];
}

function renderDice(stage: HTMLElement, index: number, patrol: number) {
  const view = root(stage);
  const { rolls } = diceTrace(patrol);
  const at = Math.min(index, rolls.length);
  const roll = at > 0 ? rolls[at - 1] : undefined;
  view.append(cells(faces.length, (i) => ({
    text: String(faces[i]),
    on: i < at,
    focus: !!roll && i === (at - 1) % faces.length && index <= rolls.length,
    tone: faces[i] === 6 ? 'value' : undefined,
  }), `さいころの目の並び ${faces.join('・')}。振った所まで塗っています`));
  const lottery = box('くじ', { active: roll?.who === 'くじ' && index <= rolls.length, tone: 'value' });
  lottery.append(list(rolls.filter((item, i) => item.who === 'くじ' && i < at).map((item) => ({ text: rollLine(item), tone: item.result === '当たり' ? 'value' as const : undefined })), 'くじの結果'));
  if (!rolls.some((item, i) => item.who === 'くじ' && i < at)) lottery.append(el('div', 'gpv-sub', '(まだ引いていない)'));
  const patrolBox = box('見回り', { active: roll?.who === '見回り' && index <= rolls.length, sub: `同じさいころを ${patrol} 回振る` });
  patrolBox.append(list(rolls.filter((item, i) => item.who === '見回り' && i < at).map((item) => ({ text: rollLine(item) })), '見回りの結果'));
  view.append(row(lottery, patrolBox));
  const wins = rolls.filter((item, i) => item.who === 'くじ' && item.result === '当たり' && i < at).map((item) => item.name);
  view.append(chips(badge(`振った ${at} 回`, 'accent'), badge(wins.length ? `当たり: ${wins.join('・')}` : '当たり: まだ', wins.length ? 'value' : 'neutral')));
}

// ---- module ------------------------------------------------------------------------------------------

const titles: Record<Kind, string> = {
  book: '予約帳は何冊か',
  writers: 'どこからでも書き換えられるまき置き場',
  dice: '1 つのさいころを分け合う',
};

export default {
  title: 'シングルトンの図',
  summary: '予約帳が 2 冊あると同じ区画を 2 組に貸し、1 冊にすると断れることを確かめます。どこからでも書き換えられるまき置き場では誰が数を変えたかが残らないこと、1 つのさいころを分け合うと、ほかの係が振った回数でくじの結果が変わることも、ページの C# の例と同じ値で確かめます。',
  mount(host, ctx, props = {}) {
    const kind = kindOf(kinds, props.kind, 'book');
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    let setup: ((controls: HTMLElement, reset: () => void) => void) | undefined;
    switch (kind) {
      case 'book': {
        const mode = kindOf(['two', 'one'] as const, props.mode, 'one');
        notes = () => bookNotes(mode);
        render = (stage, step) => renderBook(stage, step, mode);
        break;
      }
      case 'writers': {
        notes = writerNotes;
        render = renderWriters;
        break;
      }
      case 'dice': {
        const state = { patrol: 1 };
        notes = () => diceNotes(state.patrol);
        render = (stage, step) => renderDice(stage, step, state.patrol);
        setup = (controls, reset) => slider(controls, '見回りが振る回数', 0, 3, 1, state.patrol, (value) => `${value} 回`, (value) => {
          state.patrol = value;
          reset();
        });
        break;
      }
    }
    const summary = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    const title = typeof props.title === 'string' ? props.title : titles[kind];
    return mountPlayer(host, ctx, { title, summary, steps: notes, setup, render });
  },
} satisfies VizModule;
