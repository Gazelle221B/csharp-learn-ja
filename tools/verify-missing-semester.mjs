// Runs every terminal example of the Missing Semester path in a real bash and
// compares the output with the recording that the pages display.
//
//   npm run verify:missing-semester            照合する(既定)
//   npm run verify:missing-semester -- --record 実行し直して記録を書き換える
//   npm run verify:missing-semester -- --only l1-pipe   1 つの例だけ
//   npm run verify:missing-semester -- --remote <ssh の接続先>  別の OS で動かして差を表示する(失敗にはしない)
//
// 置き換えの規則(記録と照合の両方に同じものを使う):
// 1. 例は毎回空の作業場所 /tmp/missing-semester-verify に、
//    src/data/missing-semester/workspace を home/learner として写してから動かす。
//    写したファイルの時刻は写した時刻にそろえる(dotnet run が前の回に作った古いビルドを使わないように)。
//    HOME もそこを指すので、出力の /tmp/missing-semester-verify は取り除き、/home/learner に見せる。
//    コマンドに書いた /home/learner は、実行の直前に同じ作業場所へ読み替える。
// 2. 改行は \r\n を \n にそろえる(Windows の Console.WriteLine は \r\n を出す)。
// 3. 記録用スクリプトの中で出たシェル自身のエラーは「…: eval: line N: 」が頭に付くので、
//    端末で打ったときと同じ「bash: 」に置き換える。
// 4. 印 tty の付いた手順では、ls に -C -T 0 を付けて動かす。端末に出す ls は横に並べるが、
//    記録はファイルに出すので、そのままだと 1 行に 1 つになるため。桁そろえのタブは空白にする
//    (端末ではタブが空白と同じ見た目になるので、表示を同じにするため)。
// 5. Windows の dotnet が出す \home\learner\… の形の場所(1 の取り除きの後に残る)は、/ で区切る形にそろえる。
//    Linux と Mac の dotnet が出す /home/learner/… と同じ見た目にするため。
// 6. 手順に vary(正規表現の文字列の配列)があれば、照合の前に、記録と実行の両方で当たった所を … に置き換える。
//    時間のように毎回変わる数に使う。^ と $ は 1 行ごとの頭と終わりに当たる(m の印で読む)。記録には実際に動かしたときの出力を、そのまま「例」として残す。
//    変わらない部分(行の並び、ラベル、プログラムが出した大小の判定)は、そのまま照合する。
// 7. git を使う例(印 git の付いた例)は、git の名前・メール・時刻を環境変数で固定し、
//    手元のグローバル設定とシステムの設定を読まない(GIT_CONFIG_GLOBAL=/dev/null、GIT_CONFIG_NOSYSTEM=1)。
//    既定のブランチ名 main と core.autocrlf=false も環境変数(GIT_CONFIG_COUNT)で渡す。
//    これでコミットの番号(ハッシュ)まで毎回同じになる。名前とメールは架空のもの(Learner <learner@example.com>)。
// 8. NuGet からテストの部品を借りる例(印 nuget の付いた例)は、部品の置き場(NUGET_PACKAGES)を
//    作業場所の外の /tmp/missing-semester-nuget にして、1 回の検査の中で使い回す。検査を始めるたびに空にして
//    nuget.org から取り直す(一時フォルダの掃除で中身だけ消えた部品を、dotnet は「ある」と見なして失敗するため)。
//    取り先は例のフォルダの nuget.config で nuget.org だけに決め、借りる版は dotnet new xunit が書く番号で決まる。
// PATH は /usr/bin と dotnet の場所だけにし(印 git の付いた例は git の場所も足す)、
// LANG・LC_ALL は C.UTF-8、TZ は UTC に固定する。
// dotnet のメッセージは DOTNET_CLI_UI_LANGUAGE=ja で日本語にそろえる。
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const root = fileURLToPath(new URL('../', import.meta.url));
const dataFile = path.join(root, 'src/data/missing-semester/sessions.json');
const workspace = path.join(root, 'src/data/missing-semester/workspace');
const sandboxPosix = '/tmp/missing-semester-verify';
const home = '/home/learner';
const nugetCache = '/tmp/missing-semester-nuget';

const { values } = parseArgs({
  options: {
    record: { type: 'boolean', default: false },
    only: { type: 'string', multiple: true },
    remote: { type: 'string' },
    bash: { type: 'string' },
  },
});

const bash = values.bash ?? process.env.MS_BASH
  ?? (process.platform === 'win32' ? 'C:\\Program Files\\Git\\bin\\bash.exe' : 'bash');

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, ...options });
  if (result.error) throw result.error;
  return result;
}

/** Where /tmp of this bash lives, in a form Node can write to. */
function hostTmp() {
  const result = run(bash, ['--norc', '--noprofile', '-c', 'cygpath -m /tmp 2>/dev/null || echo /tmp']);
  return result.stdout.trim();
}

/** The folder that holds dotnet, as this bash spells it. */
function dotnetDir() {
  const result = run(bash, ['--norc', '--noprofile', '-c', 'command -v dotnet']);
  const found = result.stdout.trim();
  if (!found) throw new Error('dotnet が見つかりません。.NET 10 SDK を入れてください。');
  return path.posix.dirname(found);
}

// git の記録を毎回同じにするための設定(架空の名前と、固定した時刻)。
const gitEnvironment = [
  'export GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL=/dev/null GIT_TERMINAL_PROMPT=0',
  'export GIT_AUTHOR_NAME=Learner GIT_AUTHOR_EMAIL=learner@example.com GIT_COMMITTER_NAME=Learner GIT_COMMITTER_EMAIL=learner@example.com',
  "export GIT_AUTHOR_DATE='2026-12-01T10:00:00+09:00' GIT_COMMITTER_DATE='2026-12-01T10:00:00+09:00'",
  'export GIT_CONFIG_COUNT=2 GIT_CONFIG_KEY_0=init.defaultBranch GIT_CONFIG_VALUE_0=main GIT_CONFIG_KEY_1=core.autocrlf GIT_CONFIG_VALUE_1=false',
];

/** The folder that holds git, as this bash spells it (Git Bash keeps it outside /usr/bin). */
function gitDir() {
  const result = run(bash, ['--norc', '--noprofile', '-c', 'command -v git']);
  const found = result.stdout.trim();
  if (!found) throw new Error('git が見つかりません。Git を入れてください。');
  return path.posix.dirname(found);
}

function quote(text) {
  return `'${text.replaceAll("'", `'\\''`)}'`;
}

/** Build the bash script that replays one session and writes each step's output to files. */
function script(session, pathValue) {
  const lines = [
    `SANDBOX=${sandboxPosix}`,
    `export HOME="$SANDBOX${home}"`,
    `export PATH=${quote(pathValue)}`,
    'export LANG=C.UTF-8 LC_ALL=C.UTF-8 TZ=UTC COLUMNS=80',
    'export DOTNET_NOLOGO=1 DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_SKIP_FIRST_TIME_EXPERIENCE=1 DOTNET_CLI_UI_LANGUAGE=ja',
    // NUGET_PACKAGES が外で決まっていると、例の nuget.config で選んだ置き場より優先されてしまう。
    'unset GREETING CDPATH BASH_ENV ENV NUGET_PACKAGES',
    ...gitEnvironment,
    ...(session.nuget ? [`export NUGET_PACKAGES=${nugetCache}`] : []),
    'cd "$HOME"',
    'shopt -s expand_aliases',
    'set -m',
    // 記録のための pwd や echo で $? が上書きされないよう、直前の手順の終了コードを戻してから次を動かす。
    '__ms_return() { return "$1"; }',
    '__ms_status=0',
  ];
  (session.setup ?? []).forEach((_, index) => {
    lines.push(`eval "$(cat "$SANDBOX/cmd/setup-${index}")" >"$SANDBOX/out/setup-${index}" 2>&1 </dev/null || { echo "setup ${index} が失敗しました:" >&2; cat "$SANDBOX/out/setup-${index}" >&2; exit 97; }`);
  });
  session.steps.forEach((step, index) => {
    lines.push(`pwd > "$SANDBOX/out/${index}.dir"`);
    // Mac の ls(BSD 版)には -T 0 が無いので、横に並べてからタブを空白に直す。
    if (step.tty) lines.push('if command ls -T 0 -d . >/dev/null 2>&1; then ls() { command ls -C -T 0 "$@"; }; else ls() { command ls -C "$@" | expand; }; fi');
    // $(cat …) も $? を書き換えるので、先に読み込んでから終了コードを戻す。
    lines.push(`__ms_cmd=$(cat "$SANDBOX/cmd/${index}")`);
    lines.push('__ms_return "$__ms_status"');
    lines.push(`eval "$__ms_cmd" > "$SANDBOX/out/${index}" 2>&1 </dev/null`);
    lines.push('__ms_status=$?');
    lines.push(`echo "$__ms_status" > "$SANDBOX/out/${index}.status"`);
    if (step.tty) lines.push('unset -f ls');
  });
  return lines.join('\n') + '\n';
}

function toLocalCommand(text) {
  return text.replaceAll(home, sandboxPosix + home);
}

export function normalize(text, sandboxHost) {
  let result = text.replace(/\r\n/g, '\n');
  for (const prefix of [sandboxPosix, sandboxHost, sandboxHost.replaceAll('/', '\\')]) {
    if (prefix) result = result.replaceAll(prefix, '');
  }
  result = result.replace(/\\home\\learner(?:\\[^\\\s:*?"<>|()[\]]+)*\\?/g, (found) => found.replaceAll('\\', '/'));
  return result.replace(/^.*?run\.sh: (?:eval: )?line \d+: /gm, 'bash: ');
}

/** vary に書いた、毎回変わる所を … に置き換えます(照合のときだけ使います)。 */
export function mask(text, vary = []) {
  return vary.reduce((result, pattern) => result.replace(new RegExp(pattern, 'gm'), '…'), text);
}

function displayDir(dir) {
  if (dir === home) return '~';
  return dir.startsWith(home + '/') ? '~' + dir.slice(home.length) : dir;
}

function privacyProblems(text) {
  const problems = [];
  const user = os.userInfo().username;
  if (user && user.length > 2 && text.toLowerCase().includes(user.toLowerCase())) problems.push('ユーザー名');
  const homedir = os.homedir().replaceAll('\\', '/');
  if (text.replaceAll('\\', '/').includes(homedir)) problems.push('ホームフォルダの場所');
  return problems;
}

/** 画面に出す前に、ユーザー名とホームフォルダの名前を伏せます。照合が済んだあとの値にだけ使います。 */
function hideUser(value) {
  if (typeof value !== 'string') return value;
  return [os.userInfo().username, path.basename(os.homedir())].filter((name) => name.length > 2)
    .reduce((text, name) => text.replace(new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '(ユーザー名)'), value);
}

/**
 * Copy the workspace and set every file's time to now. Windows keeps the time of the original file
 * when copying, and dotnet run file.cs then may reuse a build of an older content that an earlier
 * run left behind (dotnet decides by the file time whether to build again).
 */
function copyWorkspace(sandbox) {
  // 一時フォルダでも教材と同じ SDK で dotnet new / pack / test を動かす。
  // 受講者のホームより上に置くので、ls や Git の演習には出てこない。
  cpSync(path.join(root, 'global.json'), path.join(sandbox, 'global.json'));
  const target = path.join(sandbox, 'home', 'learner');
  cpSync(workspace, target, { recursive: true });
  const now = new Date();
  for (const entry of readdirSync(target, { recursive: true, withFileTypes: true })) {
    if (entry.isFile()) utimesSync(path.join(entry.parentPath, entry.name), now, now);
  }
}

/** Copy the workspace and replay one session in the local bash. */
function replayLocal(id, session, context) {
  const sandboxHost = path.join(context.tmp, 'missing-semester-verify');
  rmSync(sandboxHost, { recursive: true, force: true });
  mkdirSync(path.join(sandboxHost, 'home'), { recursive: true });
  mkdirSync(path.join(sandboxHost, 'cmd'));
  mkdirSync(path.join(sandboxHost, 'out'));
  copyWorkspace(sandboxHost);
  (session.setup ?? []).forEach((command, index) =>
    writeFileSync(path.join(sandboxHost, 'cmd', `setup-${index}`), toLocalCommand(command)));
  session.steps.forEach((step, index) =>
    writeFileSync(path.join(sandboxHost, 'cmd', String(index)), toLocalCommand(step.cmd)));
  const pathValue = session.git && context.git !== '/usr/bin' ? `${context.path}:${context.git}` : context.path;
  writeFileSync(path.join(sandboxHost, 'run.sh'), script(session, pathValue));
  const result = run(bash, ['--norc', '--noprofile', `${sandboxPosix}/run.sh`], { timeout: 10 * 60_000 });
  if (result.status !== 0) throw new Error(`${id}: 記録用スクリプトが失敗しました。\n${hideUser(result.stderr)}`);
  const hostForm = sandboxHost.replaceAll('\\', '/');
  const steps = session.steps.map((_, index) => {
    const read = (suffix = '') => readFileSync(path.join(sandboxHost, 'out', `${index}${suffix}`), 'utf8');
    const out = normalize(read(), hostForm);
    const problems = privacyProblems(out);
    if (problems.length && values.record) throw new Error(`${id} の手順 ${index + 1} の出力に個人の情報があります: ${problems.join('、')}`);
    // 照合では止めずに、記録との違いとして見せる(名前は画面に出すときに伏せる)。失敗の本当の理由が分かり、残りの例も確かめられる。
    return { dir: displayDir(normalize(read('.dir'), hostForm).trim()), out, status: Number(read('.status').trim()) };
  });
  rmSync(sandboxHost, { recursive: true, force: true });
  return steps;
}

/** Replay a session over ssh on another OS. Files are sent and removed afterwards. */
function replayRemote(id, session, host) {
  const local = path.join(os.tmpdir(), `ms-remote-${process.pid}`);
  rmSync(local, { recursive: true, force: true });
  mkdirSync(path.join(local, 'home'), { recursive: true });
  mkdirSync(path.join(local, 'cmd'));
  mkdirSync(path.join(local, 'out'));
  copyWorkspace(local);
  (session.setup ?? []).forEach((command, index) =>
    writeFileSync(path.join(local, 'cmd', `setup-${index}`), toLocalCommand(command)));
  session.steps.forEach((step, index) =>
    writeFileSync(path.join(local, 'cmd', String(index)), toLocalCommand(step.cmd)));
  // dotnet の場所は接続先で探して MS_DOTNET_DIR で渡す(接続先の設定ファイルは読まない)。
  const pathValue = '/usr/bin:/bin:${MS_DOTNET_DIR}';
  writeFileSync(path.join(local, 'run.sh'), script(session, pathValue).replace(`export PATH='${pathValue}'`, `export PATH="${pathValue}"`));
  try {
    const tar = run('tar', ['-C', local, '-cf', '-', '.'], { encoding: 'buffer' });
    const remoteScript = [
      `rm -rf ${sandboxPosix}`, `mkdir -p ${sandboxPosix}`, `tar -C ${sandboxPosix} -xmf -`,
      `chmod +x ${sandboxPosix}${home}/scripts/*.sh ${sandboxPosix}${home}/bin/* 2>/dev/null`,
      'for d in /usr/local/share/dotnet /usr/share/dotnet /usr/lib/dotnet "$HOME/.dotnet" /opt/homebrew/bin /usr/local/bin; do [ -x "$d/dotnet" ] && { MS_DOTNET_DIR="$d"; break; }; done',
      `MS_DOTNET_DIR="$MS_DOTNET_DIR" bash --norc --noprofile ${sandboxPosix}/run.sh >/dev/null 2>&1`,
      `cd ${sandboxPosix}/out && for f in *; do printf '@@%s@@\\n' "$f"; cat "$f"; done`,
      `rm -rf ${sandboxPosix}`,
    ].join('; ');
    const result = run('ssh', [host, remoteScript], { input: tar.stdout, timeout: 10 * 60_000 });
    if (result.status !== 0) throw new Error(`${id}: ${host} での実行に失敗しました。\n${result.stderr}`);
    const files = new Map();
    let current;
    for (const line of result.stdout.split('\n')) {
      const marker = line.match(/^@@(.+)@@$/);
      if (marker) { current = marker[1]; files.set(current, []); continue; }
      if (current) files.get(current).push(line);
    }
    const read = (name) => (files.get(name) ?? []).join('\n');
    return session.steps.map((_, index) => ({
      dir: displayDir(normalize(read(`${index}.dir`), '').trim()),
      out: normalize(read(String(index)), '').replace(/\n?$/, '\n').replace(/^\n$/, ''),
      status: Number(read(`${index}.status`).trim()),
    }));
  } finally {
    rmSync(local, { recursive: true, force: true });
  }
}

function main() {
  const data = JSON.parse(readFileSync(dataFile, 'utf8'));
  const ids = values.only?.length ? values.only : Object.keys(data.sessions);
  for (const id of ids) if (!data.sessions[id]) throw new Error(`例が見つかりません: ${id}`);
  if (!existsSync(workspace)) throw new Error(`作業用のフォルダがありません: ${workspace}`);

  if (values.remote) {
    let differences = 0;
    for (const id of ids) {
      const session = data.sessions[id];
      const actual = replayRemote(id, session, values.remote);
      session.steps.forEach((step, index) => {
        const got = actual[index];
        if (mask(got.out, step.vary) !== mask(step.out, step.vary) || got.status !== step.status) {
          differences++;
          console.log(`差 ${id} #${index + 1} $ ${step.cmd}\n  記録: ${JSON.stringify(step.out)} (${step.status})\n  ${values.remote}: ${JSON.stringify(got.out)} (${got.status})`);
        }
      });
    }
    console.log(`${values.remote} で ${ids.length} 例を実行し、記録との差は ${differences} か所でした。`);
    return;
  }

  const context = { tmp: hostTmp(), path: `/usr/bin:${dotnetDir()}`, git: gitDir() };
  if (ids.some((id) => data.sessions[id].nuget)) {
    rmSync(path.join(context.tmp, path.posix.basename(nugetCache)), { recursive: true, force: true });
  }
  let checked = 0;
  const failures = [];
  for (const id of ids) {
    const session = data.sessions[id];
    const actual = replayLocal(id, session, context);
    session.steps.forEach((step, index) => {
      const got = actual[index];
      checked++;
      if (values.record) {
        Object.assign(step, got);
        return;
      }
      for (const key of ['dir', 'out', 'status']) {
        const same = key === 'out' ? mask(step.out, step.vary) === mask(got.out, step.vary) : step[key] === got[key];
        if (!same) {
          failures.push(`${id} #${index + 1} $ ${step.cmd}\n  ${key} 記録: ${JSON.stringify(step[key])}\n  ${key} 実行: ${JSON.stringify(hideUser(got[key]))}`);
        }
      }
    });
    process.stdout.write('.');
  }
  process.stdout.write('\n');
  if (values.record) {
    writeFileSync(dataFile, JSON.stringify(data, null, 2) + '\n');
    console.log(`${ids.length} 例 ${checked} 手順を実行し、記録を書き換えました。`);
    return;
  }
  if (failures.length) {
    console.error(failures.join('\n'));
    console.error(`${failures.length} か所が記録と違います。`);
    process.exitCode = 1;
    return;
  }
  console.log(`Missing Semester の例 ${ids.length} 例 ${checked} 手順が、すべて記録と一致しました。`);
}

main();
