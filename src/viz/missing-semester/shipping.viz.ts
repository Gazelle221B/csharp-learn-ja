// Missing Semester 第8回(パッケージと配布)の図です。
// パッケージの中身・版の番号・publish の結果は、sessions.json に記録した本物の dotnet の出力から読みます。
// 時刻・大きさのように毎回変わる所は、図でも「例」と断ります。
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { type Step, arrow, badge, box, command, el, lines, need, root } from './tools-lib';
import './practice-viz.css';

const kinds = ['package', 'semver', 'publish'] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  package: 'パッケージを作って、取り先から借りる',
  semver: '版の番号と、上げたときに起きること',
  publish: '配る形: ランタイムに頼るか、全部入れるか',
};

const find = (runs: Step[], pattern: RegExp) => runs.find((run) => pattern.test(run.cmd));

// ---- package -----------------------------------------------------------------------------------------

interface PackageData { pack: Step; listing: Step; files: string[]; add: Step; reference: string; run: Step; cache: Step; nupkg: string }

function readPackage(runs: Step[]): PackageData {
  const pack = find(runs, /^dotnet pack/)!;
  const listing = find(runs, /^unzip -l/)!;
  const files = [...listing.out.matchAll(/^\s*\d+\s+\S+\s+\S+\s+(\S+)$/gm)].map((match) => match[1]!);
  return {
    pack, listing, files,
    add: find(runs, /^dotnet add package/)!,
    reference: (find(runs, /^grep PackageReference/)?.out ?? '').trim(),
    run: find(runs, /^dotnet run/)!,
    cache: find(runs, /^ls \.\.\/packages/)!,
    nupkg: listing.cmd.split('/').at(-1) ?? '',
  };
}

function packageNotes(data: PackageData) {
  const dll = data.files.find((file) => file.endsWith('.dll')) ?? '';
  const spec = data.files.find((file) => file.endsWith('.nuspec')) ?? '';
  return [
    `dotnet pack で、ライブラリのフォルダから ${data.nupkg} を作り、feed フォルダに置きました。これが「パッケージ」です。`,
    `中を開くと ${data.files.length} 個のファイルがありました。ビルドした ${dll} と、名前・版・作者を書いた ${spec} が主役です。中身は zip と同じ形なので、unzip で一覧を出せます。`,
    `使う側の app で dotnet add package を打つと、App.csproj に「${data.reference}」の 1 行が増えます。nuget.config が、取り先を feed フォルダに決めています。`,
    `復元(restore)で、feed から packages フォルダへ ${data.cache.out.trim()} の版が写されました。ビルドはそこを読み、「${data.run.out.trim()}」と出しました。`,
  ];
}

function renderPackage(stage: HTMLElement, index: number, data: PackageData) {
  const view = root(stage);
  view.append(command([data.pack, data.listing, data.add, data.cache][index]!));
  const row = el('div', 'msv-row');
  const source = box('greeting-1.0.0', { sub: 'ライブラリのソース', active: index === 0 });
  source.append(lines('Greeting.csproj\nGreeting.cs'));
  const feed = box('feed(取り先)', { sub: '配られたパッケージ', active: index === 0 || index === 1, tone: 'value' });
  feed.append(lines(index === 1 ? data.files.join('\n') : data.nupkg));
  const app = box('app(使う側)', { sub: 'App.csproj と nuget.config', active: index >= 2 });
  app.append(lines(index >= 2 ? `${data.reference}\n${index === 3 ? '→ ' + data.run.out.trim() : ''}` : 'まだ参照していません'));
  row.append(source, feed, app);
  view.append(row);
  if (index === 3) {
    const cache = box('packages/learner.greeting', { sub: '復元で写された版', tone: 'value', active: true });
    cache.append(lines(data.cache.out));
    view.append(arrow('↓ restore'), cache);
  } else if (index === 1) {
    view.append(badge('中身の時刻は作るたびに変わる(図の一覧は記録の例)', 'neutral'));
  }
}

// ---- semver ------------------------------------------------------------------------------------------

interface SemverData { versions: string[]; outdated: string; tries: { version: string; run: Step; ok: boolean }[]; runs: Step[] }

function readSemver(runs: Step[]): SemverData {
  const versions = [...(find(runs, /^ls \.\.\/feed/)?.out ?? '').matchAll(/Learner\.Greeting\.(\d+\.\d+\.\d+)\.nupkg/g)].map((match) => match[1]!);
  const outdated = (find(runs, /--outdated/)?.out ?? '').split('\n').filter((line) => /^\s*(?:最上位|>)/.test(line)).join('\n');
  const tries: SemverData['tries'] = [];
  runs.forEach((run, index) => {
    const version = run.cmd.match(/--version (\d+\.\d+\.\d+)/)?.[1];
    if (!version) return;
    const result = runs.slice(index + 1).find((next) => /^dotnet (?:run|build)/.test(next.cmd));
    if (result) tries.push({ version, run: result, ok: result.status === 0 });
  });
  return { versions, outdated, tries, runs };
}

function versionView(version: string, from?: string) {
  const node = el('span', 'msv-version');
  const parts = version.split('.');
  const old = from?.split('.') ?? parts;
  const names = ['major', 'minor', 'patch'];
  parts.forEach((part, index) => {
    const span = el('span', '', part);
    span.dataset.part = names[index]!;
    if (part !== old[index]) span.dataset.changed = '';
    node.append(span);
    if (index < 2) node.append(document.createTextNode('.'));
  });
  return node;
}

function semverNotes(data: SemverData) {
  const [minor, major] = data.tries;
  const error = major?.run.out.match(/error (CS\d+)/)?.[1] ?? '';
  return [
    `feed には ${data.versions.join('・')} の 3 つの版があります。番号は「大きな変更.機能の追加.直し」(MAJOR.MINOR.PATCH)の順に並んでいます。`,
    `dotnet list package --outdated は、要求した版・実際に使っている版・いちばん新しい版を並べます。app は ${data.versions[0]} を使い、${data.versions.at(-1)} が出ています。`,
    `${minor?.version} に上げました。真ん中の数(MINOR)だけが増えた版は「前の使い方はそのまま、機能を足した」という約束です。dotnet run は${minor?.ok ? '前と同じように動きました' : '失敗しました'}。`,
    `${major?.version} に上げました。左の数(MAJOR)が増えた版は「前の使い方が使えなくなることがある」という知らせです。ビルドは ${error} で失敗しました。Hello の引数が 2 つに変わったからです。`,
  ];
}

function renderSemver(stage: HTMLElement, index: number, data: SemverData) {
  const view = root(stage);
  const [minor, major] = data.tries;
  const ladder = box('feed にある版', { active: index === 0 });
  const chips = el('div', 'msv-chips');
  data.versions.forEach((version, position) => {
    chips.append(versionView(version, data.versions[position - 1]));
    if (position < data.versions.length - 1) chips.append(el('span', 'msv-sub', '→'));
  });
  ladder.append(chips, el('div', 'msv-sub', '色: 左 = MAJOR(大きな変更)、中 = MINOR(機能の追加)、右 = PATCH(直し)'));
  view.append(ladder);
  if (index === 1) {
    view.append(command(find(data.runs, /--outdated/)!), lines(data.outdated));
    return;
  }
  if (index >= 2) {
    const attempt = index === 2 ? minor! : major!;
    const card = box(`${attempt.version} に上げて動かす`, { active: true, tone: attempt.ok ? 'value' : 'warning' });
    card.append(versionView(attempt.version, index === 2 ? data.versions[0] : minor?.version));
    const out = attempt.ok ? attempt.run.out.trim() : attempt.run.out.split('\n').find((line) => /error CS/.test(line))?.replace(/ \[[^\]]+\]$/, '') ?? '';
    card.append(lines(out), badge(attempt.ok ? '動いた(前と同じ使い方でよい)' : 'ビルドに失敗(使い方が変わった)', attempt.ok ? 'value' : 'warning'));
    view.append(command(attempt.run), card);
  }
}

// ---- publish -----------------------------------------------------------------------------------------

interface PublishData { framework: Step; files: string[]; run: Step; contained: Step; count: number; sizes: Map<string, string>; runs: Step[] }

function readPublish(runs: Step[]): PublishData {
  const listing = find(runs, /^ls fd$/)!;
  const sizes = new Map([...(find(runs, /^du /)?.out ?? '').matchAll(/^(\S+)\t(\S+)$/gm)].map((match) => [match[2]!, match[1]!]));
  return {
    framework: find(runs, /^dotnet publish -o/)!,
    files: listing.out.trim().split(/\s+/),
    run: find(runs, /^dotnet fd\//)!,
    contained: find(runs, /--self-contained/)!,
    count: Number((find(runs, /wc -l/)?.out ?? '').trim()),
    sizes,
    runs,
  };
}

function publishNotes(data: PublishData) {
  return [
    `dotnet publish は、配るためのフォルダを作ります。何も付けないと、fd に ${data.files.length} 個のファイルができました。中心は、ビルドした Hello.dll です。`,
    `このフォルダには、C# を動かす土台(.NET ランタイム)が入っていません。相手のパソコンに .NET が入っていれば、dotnet Hello.dll で「${data.run.out.trim()}」と動きます。これを「フレームワーク依存」と呼びます。`,
    `-r linux-x64 --self-contained を付けると、Linux(x64)用に、ランタイムまで全部入れます。ファイルは ${data.count} 個に増えました。相手に .NET が無くても動きますが、OS と CPU の種類ごとに作り分けます。`,
    `大きさを比べると、fd は ${data.sizes.get('fd') ?? '?'}、sc は ${data.sizes.get('sc') ?? '?'} でした(大きさは記録の例)。全部入りは、その分だけ重くなります。`,
  ];
}

function renderPublish(stage: HTMLElement, index: number, data: PublishData) {
  const view = root(stage);
  view.append(command([data.framework, data.run, data.contained, find(data.runs, /^du /)!][index]!));
  const row = el('div', 'msv-row');
  const fd = box('fd(フレームワーク依存)', { sub: `${data.files.length} 個のファイル`, active: index <= 1 });
  fd.append(lines(data.files.join('\n')));
  if (index === 1) fd.append(badge('相手に .NET が要る', 'warning'));
  const sc = box('sc(自己完結、linux-x64)', { sub: index >= 2 ? `${data.count} 個のファイル` : 'まだ作っていません', active: index >= 2, tone: index >= 2 ? 'value' : 'muted' });
  sc.append(lines(index >= 2 ? 'Hello\nHello.dll\n…ランタイムの部品…' : '—'));
  if (index >= 2) sc.append(badge('.NET が無くても動く', 'value'));
  row.append(fd, sc);
  view.append(row);
  if (index === 1) view.append(lines(data.run.out));
  if (index === 3) {
    const sizes = box('大きさ(記録の例)', { active: true });
    const bars = el('div', 'msv-bars');
    const toBytes = (text: string) => {
      const match = text.match(/^([\d.]+)([KMG]?)$/);
      if (!match) return 0;
      return Number(match[1]) * ({ '': 1, K: 1e3, M: 1e6, G: 1e9 }[match[2]!] ?? 1);
    };
    const most = Math.max(...[...data.sizes.values()].map(toBytes), 1);
    for (const [name, size] of data.sizes) {
      const bar = el('div', 'msv-bar');
      if (name === 'sc') bar.dataset.active = '';
      bar.append(el('span', '', `${name}: ${size}`));
      const track = el('div', 'msv-bar-track');
      const fill = el('div', 'msv-bar-fill');
      fill.style.inlineSize = `${Math.max(1, (toBytes(size) / most) * 100)}%`;
      track.append(fill);
      bar.append(track);
      bars.append(bar);
    }
    sizes.append(bars);
    view.append(sizes);
  }
}

// ---- module ------------------------------------------------------------------------------------------

export default {
  title: 'パッケージと配布の図',
  summary: 'パッケージを作って取り先から借りる流れ、版の番号を上げたときに起きること、publish で作る 2 つの配り方を、記録した本物の dotnet の出力で段階ごとに確かめます。',
  mount(host, ctx, props = {}) {
    const kind: Kind = kinds.find((item) => item === props.kind) ?? 'package';
    const runs = need(props.steps as Step[] | undefined, 3, kind);
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    switch (kind) {
      case 'package': {
        const data = readPackage(runs);
        if (!data.files.length || !data.add || !data.run || !data.cache) throw new Error('package の図には pack・unzip・add・run・ls の記録が必要です');
        notes = () => packageNotes(data);
        render = (stage, step) => renderPackage(stage, step, data);
        break;
      }
      case 'semver': {
        const data = readSemver(runs);
        if (data.versions.length < 3 || data.tries.length < 2) throw new Error('semver の図には 3 つの版と 2 回の上げ直しの記録が必要です');
        notes = () => semverNotes(data);
        render = (stage, step) => renderSemver(stage, step, data);
        break;
      }
      case 'publish': {
        const data = readPublish(runs);
        if (!data.count || data.sizes.size < 2) throw new Error('publish の図には ls と du の記録が必要です');
        notes = () => publishNotes(data);
        render = (stage, step) => renderPublish(stage, step, data);
        break;
      }
    }
    const description = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    return mountPlayer(host, ctx, { title: titles[kind], summary: description, steps: notes, render: (stage, step) => render(stage, step) });
  },
} satisfies VizModule;
