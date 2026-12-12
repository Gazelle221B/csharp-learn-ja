// Missing Semester 第9回(セキュリティと暗号)の図です。
// ハッシュの値・ビットの数・鍵で開けた結果は、sessions.json に記録した本物の出力から読みます。
// 鍵と乱数は動かすたびに変わるので、図では「何バイトか」「開けたか」のような、毎回同じになる性質を見せます。
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { type Step, arrow, badge, box, command, el, lines, need, root } from './tools-lib';
import './practice-viz.css';

const kinds = ['avalanche', 'entropy', 'keys'] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  avalanche: '1 文字ちがうと、ハッシュは全部ちがう',
  entropy: 'パスワードの当てにくさ(ビットの数)',
  keys: '公開鍵で閉じて秘密鍵で開ける・秘密鍵で署名して公開鍵で確かめる',
};

// ---- avalanche ---------------------------------------------------------------------------------------

interface Digest { run: Step; input: string; hex: string }

function readDigests(runs: Step[]): Digest[] {
  return runs.map((run) => ({
    run,
    input: run.cmd.match(/echo -n (\S+)/)?.[1] ?? '',
    hex: run.out.match(/^([0-9a-f]{64})/)?.[1] ?? '',
  }));
}

function differences(a: string, b: string) {
  let count = 0;
  for (let index = 0; index < a.length; index++) if (a[index] !== b[index]) count++;
  return count;
}

function avalancheNotes(digests: Digest[]) {
  const [first, second, again] = digests;
  const diff = differences(first!.hex, second!.hex);
  return [
    `「${first!.input}」の SHA-256 です。16 進数(0〜9 と a〜f)で 64 文字、つまり 256 ビットです。入れた文字が何文字でも、出てくる長さは同じです。`,
    `最後の 1 文字だけ変えた「${second!.input}」です。64 文字のうち ${diff} 文字がちがいます(色の付いた升)。似た入力から、似た出力は出てきません。`,
    `もう一度「${again!.input}」を入れました。1 回目と 64 文字すべて同じです(${differences(first!.hex, again!.hex)} 文字ちがい)。同じ入力からは、いつも同じハッシュが出ます。`,
    `だからハッシュは「中身の指紋」に使えます。配られたファイルのハッシュと、手元で計算したハッシュが同じなら、途中で書き換えられていないと分かります。`,
  ];
}

function hexGrid(hex: string, compare?: string, mode: 'diff' | 'same' = 'diff') {
  const grid = el('div', 'msv-hex');
  [...hex].forEach((char, index) => {
    const cell = el('span', '', char);
    if (compare !== undefined) {
      if (mode === 'diff' && compare[index] !== char) cell.dataset.diff = '';
      if (mode === 'same' && compare[index] === char) cell.dataset.same = '';
    }
    grid.append(cell);
  });
  return grid;
}

function renderAvalanche(stage: HTMLElement, index: number, digests: Digest[]) {
  const view = root(stage);
  const [first, second, again] = digests;
  const shown = index === 0 ? first! : index === 1 ? second! : again!;
  view.append(command(shown.run));
  const top = box(`「${first!.input}」のハッシュ`, { active: index === 0 || index === 3 });
  top.append(hexGrid(first!.hex));
  view.append(top);
  if (index >= 1 && index <= 2) {
    const other = index === 1 ? second! : again!;
    const card = box(`「${other.input}」のハッシュ`, { active: true, tone: index === 1 ? 'warning' : 'value' });
    card.append(hexGrid(other.hex, first!.hex, index === 1 ? 'diff' : 'same'));
    const diff = differences(first!.hex, other.hex);
    card.append(badge(index === 1 ? `64 文字中 ${diff} 文字がちがう` : '64 文字すべて同じ', index === 1 ? 'warning' : 'value'));
    view.append(card);
  }
  if (index === 3) {
    const use = box('使いみち: 中身の指紋', { tone: 'value', active: true });
    use.append(lines('配る人: sha256sum file > SHA256SUMS\n受け取る人: sha256sum -c SHA256SUMS → OK なら同じ中身'));
    view.append(arrow(), use);
  }
}

// ---- entropy -----------------------------------------------------------------------------------------

interface Model { name: string; bits: number; years: string }

function readModels(out: string): Model[] {
  return [...out.matchAll(/^(.+?): ([\d.]+) ビット \/ 平均 (.+) 年$/gm)].map((match) => ({
    name: match[1]!, bits: Number(match[2]), years: match[3]!,
  }));
}

function entropyNotes(models: Model[]) {
  const [lower, mixed, short, long] = models;
  return [
    `${lower!.name}は ${lower!.bits} ビットです。26 通りから 8 回選ぶので、26 を 8 回掛けた数だけ候補があります。ビットは「2 を何回掛けた数か」で数えます。1 秒に 1 万回試されると、平均 ${lower!.years} 年で当たります。`,
    `${mixed!.name}は ${mixed!.bits} ビットです。1 回に選べる数が 62 通りに増え、平均 ${mixed!.years} 年になりました。1 ビット増えるごとに、試す数は 2 倍です。`,
    `${short!.name}は ${short!.bits} ビットです。言葉は覚えやすいのに、英数字 8 文字に近い強さがあります。`,
    `${long!.name}は ${long!.bits} ビット、平均 ${long!.years} 年です。長い辞書から選んだ 4 語は、ばらばらの 8 文字より、ずっと当てにくくなります。大事なのは長さと、本当にでたらめに選ぶことです。`,
  ];
}

function renderEntropy(stage: HTMLElement, index: number, models: Model[], run: Step) {
  const view = root(stage);
  view.append(command(run));
  const most = Math.max(...models.map(({ bits }) => bits));
  const chart = box('当てにくさ(棒が長いほど当てにくい)', { active: true });
  const bars = el('div', 'msv-bars');
  models.forEach((model, position) => {
    const bar = el('div', 'msv-bar');
    if (position === index) bar.dataset.active = '';
    const shown = position <= index;
    bar.append(el('span', '', shown ? `${model.name}: ${model.bits} ビット(平均 ${model.years} 年)` : `${model.name}: ?`));
    const track = el('div', 'msv-bar-track');
    const fill = el('div', 'msv-bar-fill');
    fill.style.inlineSize = shown ? `${Math.max(1, (model.bits / most) * 100)}%` : '0%';
    track.append(fill);
    bar.append(track);
    bars.append(bar);
  });
  chart.append(bars);
  view.append(chart);
  if (index === 3) view.append(badge('長さと、でたらめに選ぶことが効く', 'value'));
}

// ---- keys --------------------------------------------------------------------------------------------

interface KeyData { encrypt: Step; sign: Step; values: Map<string, string> }

function readKeys(runs: Step[]): KeyData {
  const encrypt = find(runs, /keys\.cs/)!;
  const sign = find(runs, /sign\.cs/)!;
  const values = new Map<string, string>();
  for (const line of `${encrypt.out}\n${sign.out}`.split('\n')) {
    const match = line.match(/^(.+?): (.+)$/);
    if (match) values.set(match[1]!, match[2]!);
  }
  return { encrypt, sign, values };
}

const find = (runs: Step[], pattern: RegExp) => runs.find((run) => pattern.test(run.cmd));

function keyNotes(data: KeyData) {
  const value = (name: string) => data.values.get(name) ?? '?';
  return [
    `持ち主が、鍵の組を作りました。公開鍵(${value('公開鍵のバイト数')} バイト)は誰に渡してもよく、秘密鍵は自分だけが持ちます。公開鍵は「開いた南京錠」、秘密鍵は「その鍵」にたとえられます。`,
    `送る人は、受け取った公開鍵で文を閉じました(暗号化)。暗号文は ${value('暗号文のバイト数')} バイトです。南京錠を閉じるのに、鍵は要りません。`,
    `ところが、閉じた本人でも、公開鍵では開けられません。結果は「${value('公開鍵で開ける')}」でした。開けられるのは、秘密鍵を持つ人だけです。`,
    `持ち主が秘密鍵で開けると、「${value('秘密鍵で開ける')}」が戻りました。`,
    `署名は向きが逆です。持ち主が秘密鍵で文に印(${value('署名のバイト数')} バイト)を付けます。公開鍵を持つ人は誰でも確かめられ、結果は ${value('そのままの文')} でした。`,
    `文を 1 文字変えると ${value('1 文字変えた文')}、別の人の公開鍵で確かめても ${value('別の人の公開鍵')} です。署名は「この秘密鍵の持ち主が、この文のまま書いた」ことだけを通します。`,
  ];
}

function renderKeys(stage: HTMLElement, index: number, data: KeyData) {
  const view = root(stage);
  const value = (name: string) => data.values.get(name) ?? '?';
  const signing = index >= 4;
  view.append(command(signing ? data.sign : data.encrypt));
  const row = el('div', 'msv-row');
  const owner = box('持ち主', { sub: '鍵の組を作った人', active: index === 0 || index === 3 || index === 4 });
  const ownerKeys = el('div', 'msv-chips');
  const publicTag = el('span', 'msv-key-tag', '公開鍵');
  publicTag.dataset.kind = 'public';
  const privateTag = el('span', 'msv-key-tag', '秘密鍵(渡さない)');
  privateTag.dataset.kind = 'private';
  ownerKeys.append(publicTag, privateTag);
  owner.append(ownerKeys);
  const other = box(signing ? '確かめる人' : '送る人', { sub: '公開鍵だけを持つ', active: index === 1 || index === 2 || index === 5, tone: 'value' });
  const otherKey = el('span', 'msv-key-tag', '公開鍵');
  otherKey.dataset.kind = 'public';
  other.append(otherKey);
  row.append(other, owner);
  view.append(row);
  const results: [string, string, 'value' | 'warning'][][] = [
    [['公開鍵を渡す', `${value('公開鍵のバイト数')} バイト`, 'value']],
    [['公開鍵で閉じる', `暗号文 ${value('暗号文のバイト数')} バイト`, 'value']],
    [['公開鍵で開ける', value('公開鍵で開ける'), 'warning']],
    [['秘密鍵で開ける', value('秘密鍵で開ける'), 'value']],
    [['秘密鍵で署名する', `${value('署名のバイト数')} バイト`, 'value'], ['公開鍵で確かめる', value('そのままの文'), 'value']],
    [['1 文字変えた文', value('1 文字変えた文'), 'warning'], ['別の人の公開鍵', value('別の人の公開鍵'), 'warning']],
  ];
  const card = box(signing ? '署名(印を付けて確かめる)' : '暗号(閉じて開ける)', { active: true });
  for (const [label, result, tone] of results[index]!) {
    const line = el('div', 'msv-var');
    line.append(el('span', '', label), el('span', 'msv-sub', '→'), badge(result, tone));
    card.append(line);
  }
  view.append(arrow(), card);
}

// ---- module ------------------------------------------------------------------------------------------

export default {
  title: 'セキュリティと暗号の図',
  summary: '1 文字ちがうと全部ちがうハッシュ、パスワードの作り方ごとのビットの数、公開鍵と秘密鍵の使い分けを、記録した本物の出力で段階ごとに確かめます。',
  mount(host, ctx, props = {}) {
    const kind: Kind = kinds.find((item) => item === props.kind) ?? 'avalanche';
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    switch (kind) {
      case 'avalanche': {
        const digests = readDigests(need(props.steps as Step[] | undefined, 3, kind));
        if (digests.some(({ hex }) => hex.length !== 64)) throw new Error('avalanche の図には sha256sum の出力が必要です');
        notes = () => avalancheNotes(digests);
        render = (stage, step) => renderAvalanche(stage, step, digests);
        break;
      }
      case 'entropy': {
        const run = need(props.steps as Step[] | undefined, 1, kind)[0]!;
        const models = readModels(run.out);
        if (models.length < 4) throw new Error('entropy の図には 4 つの作り方の行が必要です');
        notes = () => entropyNotes(models);
        render = (stage, step) => renderEntropy(stage, step, models, run);
        break;
      }
      case 'keys': {
        const data = readKeys(need(props.steps as Step[] | undefined, 2, kind));
        if (!data.encrypt || !data.sign) throw new Error('keys の図には keys.cs と sign.cs の記録が必要です');
        notes = () => keyNotes(data);
        render = (stage, step) => renderKeys(stage, step, data);
        break;
      }
    }
    const description = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    return mountPlayer(host, ctx, { title: titles[kind], summary: description, steps: notes, render: (stage, step) => render(stage, step) });
  },
} satisfies VizModule;
