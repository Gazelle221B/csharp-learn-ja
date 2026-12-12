// Missing Semester 第9回(セキュリティと暗号)の図です。
// ハッシュの値・ビットの数・鍵で開けた結果は、sessions.json に記録した本物の出力から読みます。
// 鍵と乱数は動かすたびに変わるので、図では「何バイトか」「開けたか」のような、毎回同じになる性質を見せます。
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { type Step, arrow, badge, box, command, el, lines, need, root, text } from './tools-lib';
import './practice-viz.css';

const kinds = ['avalanche', 'entropy', 'keys', 'kdf', 'aes'] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  avalanche: '1 文字ちがうと、ハッシュは全部ちがう',
  entropy: 'パスワードの当てにくさ(ビットの数)',
  keys: '公開鍵で閉じて秘密鍵で開ける・秘密鍵で署名して公開鍵で確かめる',
  kdf: 'パスワードから鍵を作り、鍵だけを保存して比べる',
  aes: '同じ鍵で閉じて、同じ鍵で開ける(AES-GCM)',
};

const valueOf = (out: string, name: string) => out.match(new RegExp(`^${name}: (.+)$`, 'm'))?.[1] ?? '';

// ---- kdf ---------------------------------------------------------------------------------------------
// kdf.cs を 2 回(正しいパスワードと 1 文字足したもの)動かした記録から、保存する物と、ログインで比べる様子を描く。
// 塩・回数・登録したパスワードは kdf.cs の中身から、鍵と結果は記録した出力から読む。

interface KdfLogin { run: Step; typed: string; key: string; ok: string }
interface KdfData { password: string; salt: string; rounds: string; stored: string; logins: KdfLogin[] }

function readKdf(source: string, runs: Step[]): KdfData {
  const password = source.match(/Derive\("([^"]+)", salt\)/)?.[1] ?? '';
  const salt = source.match(/FromHexString\("([0-9a-f]+)"\)/)?.[1] ?? '';
  const rounds = source.match(/Rounds = ([\d_]+);/)?.[1]?.replace(/_/g, ',') ?? '';
  const stored = valueOf(runs[0]!.out, '保存する鍵');
  const logins = runs.map((run) => ({
    run, typed: run.cmd.match(/-- "(.+)"$/)?.[1] ?? '', key: valueOf(run.out, '打った文字から作った鍵'), ok: valueOf(run.out, 'ログインできるか'),
  }));
  if (!password || !salt || !rounds || stored.length !== 64 || logins.some(({ typed, key }) => !typed || key.length !== 64)) {
    throw new Error('kdf の図には、kdf.cs の中身と、保存する鍵・打った文字から作った鍵の記録が必要です');
  }
  return { password, salt, rounds, stored, logins };
}

function kdfNotes(data: KdfData) {
  const [right, wrong] = data.logins;
  return [
    `登録のときです。パスワード「${data.password}」に塩(${data.salt.length / 2} バイトの数)を混ぜ、PBKDF2 で ${data.rounds} 回計算を重ねて、32 バイトの鍵を作ります。保存するのは塩と鍵だけで、パスワードそのものは保存しません。`,
    `ログインのときです。打たれた「${right!.typed}」から、同じ塩・同じ回数で鍵を作り直します。保存した鍵と 64 文字すべて同じなので、結果は ${right!.ok} です。`,
    `最後に 1 文字足した「${wrong!.typed}」です。作り直した鍵は、64 文字中 ${differences(data.stored, wrong!.key)} 文字が保存した鍵とちがい、結果は ${wrong!.ok} です。保存した鍵からは、元のパスワードは分かりません。`,
  ];
}

function renderKdf(stage: HTMLElement, step: number, data: KdfData) {
  const view = root(stage);
  const login = step >= 1 ? data.logins[step - 1]! : undefined;
  view.append(command((login ?? data.logins[0]!).run));
  const row = el('div', 'msv-row');
  const input = box(login ? '打たれたパスワード' : '登録するパスワード', { active: true, tone: login && login.key !== data.stored ? 'warning' : undefined });
  input.append(lines(login ? login.typed : data.password));
  const recipe = box('混ぜる物と回数', { sub: 'どちらも登録のときと同じ' });
  recipe.append(lines(`塩: ${data.salt}\n回数: ${data.rounds} 回(PBKDF2・SHA-256)`));
  row.append(input, recipe);
  view.append(row, arrow());
  const stored = box('保存した鍵', { sub: '保存するのは塩とこの鍵だけ。パスワードは保存しない', active: !login, tone: 'value' });
  stored.append(hexGrid(data.stored));
  view.append(stored);
  if (login) {
    const same = login.key === data.stored;
    const typed = box('打った文字から作った鍵', { active: true, tone: same ? 'value' : 'warning' });
    typed.append(hexGrid(login.key, data.stored, same ? 'same' : 'diff'));
    typed.append(badge(same ? `64 文字すべて同じ → ログインできるか: ${login.ok}` : `64 文字中 ${differences(data.stored, login.key)} 文字ちがう → ログインできるか: ${login.ok}`, same ? 'value' : 'warning'));
    view.append(typed);
  }
}

// ---- aes ---------------------------------------------------------------------------------------------
// aes.cs を 2 回動かした記録から、閉じる材料・暗号文・開けた結果を描く。暗号文は動かすたびに変わる(例と断る)。
// 文と鍵・nonce・印のバイト数は aes.cs の中身から、暗号文と開けた結果は記録した出力から読む。

interface AesRun { run: Step; size: string; secret: string; right: string; wrong: string }
interface AesData { plain: string; key: number; nonce: number; tag: number; runs: AesRun[] }

function readAes(source: string, runs: Step[]): AesData {
  const plain = source.match(/Encoding\.UTF8\.GetBytes\("([^"]+)"\)/)?.[1] ?? '';
  const key = Number(source.match(/byte\[\] key = RandomNumberGenerator\.GetBytes\((\d+)\)/)?.[1]);
  const nonce = Number(source.match(/byte\[\] nonce = RandomNumberGenerator\.GetBytes\((\d+)\)/)?.[1]);
  const tag = Number(source.match(/byte\[\] tag = new byte\[(\d+)\]/)?.[1]);
  const parsed = runs.map((run) => ({
    run, size: valueOf(run.out, '元の文のバイト数'), secret: valueOf(run.out, '暗号文'),
    right: valueOf(run.out, '正しい鍵で開ける'), wrong: valueOf(run.out, '違う鍵で開ける'),
  }));
  if (!plain || !key || !nonce || !tag || parsed.some(({ secret, right, wrong }) => !/^[0-9a-f]+$/.test(secret) || !right || !wrong)) {
    throw new Error('aes の図には、aes.cs の中身と、暗号文・開けた結果の記録が必要です');
  }
  return { plain, key, nonce, tag, runs: parsed };
}

function aesNotes(data: AesData) {
  const [first, second] = data.runs;
  return [
    `閉じる材料は 3 つです。元の文「${data.plain}」(${first!.size} バイト)と、乱数で作った ${data.key} バイトの鍵と、${data.nonce} バイトの nonce。AesGcm で閉じると、文と同じ ${first!.secret.length / 2} バイトの暗号文と、書き換えを見つける ${data.tag} バイトの印ができます。`,
    `もう一度動かしました。鍵と nonce が毎回ちがうので、同じ文なのに暗号文は ${first!.secret.length} 文字中 ${differences(first!.secret, second!.secret)} 文字ちがいます。暗号文の数は、記録したときの例です。`,
    `閉じたときと同じ鍵で開けると、「${first!.right}」に戻りました。`,
    `ちがう鍵で開けようとすると、印が合わないので、中身を出す前に止まります。結果は「${first!.wrong}」です。鍵を持たない人には、読めません。`,
  ];
}

function renderAes(stage: HTMLElement, step: number, data: AesData) {
  const view = root(stage);
  const [first, second] = data.runs;
  const run = step === 1 ? second! : first!;
  view.append(command(run.run));
  const row = el('div', 'msv-row');
  const plain = box('元の文', { sub: `${first!.size} バイト`, active: step === 0 || step === 2 });
  plain.append(lines(data.plain));
  const key = box('鍵(乱数)', { sub: `${data.key} バイト。閉じる人と開ける人が同じ物を持つ`, active: step !== 3, tone: step === 3 ? 'warning' : 'value' });
  const tag = el('span', 'msv-key-tag', step === 3 ? 'ちがう鍵(開けられない)' : '閉じたときと同じ鍵');
  if (step === 3) tag.dataset.kind = 'private';
  key.append(tag);
  const nonce = box('nonce(乱数)', { sub: `${data.nonce} バイト。閉じるたびに変える` });
  row.append(plain, key, nonce);
  view.append(row, arrow(step >= 2 ? '↓ 開ける(Decrypt)' : '↓ 閉じる(Encrypt)'));
  const secret = box('暗号文(記録したときの例)', { sub: `${run.secret.length / 2} バイト + 印 ${data.tag} バイト`, active: step <= 1, tone: step === 1 ? 'warning' : undefined });
  secret.append(step === 1 ? hexGrid(second!.secret, first!.secret, 'diff') : hexGrid(first!.secret));
  if (step === 1) secret.append(badge(`1 回目と ${first!.secret.length} 文字中 ${differences(first!.secret, second!.secret)} 文字ちがう`, 'warning'));
  view.append(secret);
  if (step >= 2) {
    const result = box(step === 2 ? '正しい鍵で開ける' : '違う鍵で開ける', { active: true, tone: step === 2 ? 'value' : 'warning' });
    result.append(lines(step === 2 ? first!.right : first!.wrong));
    view.append(arrow(), result);
  }
}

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
      case 'kdf': {
        const data = readKdf(text(props.source, kind), need(props.steps as Step[] | undefined, 2, kind));
        notes = () => kdfNotes(data);
        render = (stage, step) => renderKdf(stage, step, data);
        break;
      }
      case 'aes': {
        const data = readAes(text(props.source, kind), need(props.steps as Step[] | undefined, 2, kind));
        notes = () => aesNotes(data);
        render = (stage, step) => renderAes(stage, step, data);
        break;
      }
    }
    const description = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    return mountPlayer(host, ctx, { title: titles[kind], summary: description, steps: notes, render: (stage, step) => render(stage, step) });
  },
} satisfies VizModule;
