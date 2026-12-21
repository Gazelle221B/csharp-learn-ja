import { isMain } from './is-main.mjs';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { extname, isAbsolute, join, posix, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { concepts } from '../src/data/concepts.mjs';
import { paths } from '../src/lib/paths.mjs';
import { readingTracks } from '../src/lib/reading-order.mjs';
import { maskCsharp } from './concept-code.mjs';
import { parseLesson } from './concept-sources.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const codeRoot = join(root, 'code');
const tracks = { path: '学習パス', course: 'コース', unity: 'Unity' };
const kinds = {
  fence: 'コードブロック', inline: '本文のコード', quiz: 'クイズ', hint: 'ヒント',
  run: '実行例', starter: '初期コード', solution: '解答例', attribute: 'コンポーネントの表示文',
  'unity-example': 'Unity の完成コード',
};

export function orderLessons(lessons) {
  const tracks = readingTracks(lessons.map((lesson) => ({
    id: lesson.slug, data: { sidebar: { order: lesson.order } }, lesson,
  })));
  return Object.fromEntries(Object.entries(tracks).map(([track, pages]) =>
    [track, pages.map(({ lesson }) => lesson)]));
}

export function loadLessons(projectRoot = root) {
  const docsRoot = join(projectRoot, 'src/content/docs');
  const folderNames = paths.map(({ slug }) => slug);
  const lessons = folderNames.flatMap((folder) => {
    const directory = join(docsRoot, folder);
    return readdirSync(directory, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && /\.mdx?$/i.test(entry.name))
      .map((entry) => {
        const absolute = join(entry.parentPath, entry.name);
        const slug = relative(docsRoot, absolute).split(sep).join('/')
          .replace(/\.mdx?$/i, '').replace(/\/index$/, '');
        const file = relative(projectRoot, absolute).split(sep).join('/');
        const overview = /\/index\.mdx?$/i.test(file) && !/^course\/week\d+$/.test(slug);
        return { slug, file, overview, ...parseLesson(readFileSync(absolute, 'utf8'), file) };
      });
  });
  const ordered = orderLessons(lessons);
  const included = new Set(Object.values(ordered).flat().map(({ slug }) => slug));
  for (const { slug, file } of lessons) {
    if (!included.has(slug)) throw new Error(`読む順番が決まっていないページ: ${file}`);
  }
  if (included.size !== lessons.length) throw new Error('ページの slug が重複しています。');
  return ordered;
}

export function loadReference(reference, page, cache, directory = codeRoot) {
  const key = reference.path.replaceAll('\\', '/');
  const unityExample = reference.kind === 'unity-example';
  const projectRoot = resolve(directory, '..');
  const sourceRoot = unityExample ? join(projectRoot, 'unity', 'Assets') : directory;
  const from = unityExample ? join(projectRoot, posix.dirname(page.file)) : sourceRoot;
  const absolute = resolve(from, key);
  const fromSourceRoot = relative(sourceRoot, absolute);
  if (isAbsolute(fromSourceRoot) || fromSourceRoot.startsWith('..' + sep) || extname(absolute) !== '.cs') {
    throw new Error(`${page.file}:${reference.line} の C# 参照が不正です: ${reference.path}`);
  }
  const file = relative(projectRoot, absolute).split(sep).join('/');
  if (!cache.has(file)) {
    try {
      cache.set(file, readFileSync(absolute, 'utf8'));
    } catch (error) {
      throw new Error(`${page.file}:${reference.line} から ${file} を読めません。`, { cause: error });
    }
  }
  return { file, line: 1, text: cache.get(file), kind: reference.kind, referenceLine: reference.line };
}

export function lessonPositions(ordered) {
  return Object.fromEntries(Object.entries(ordered).map(([track, pages]) => [
    track, new Map(pages.map(({ slug }, index) => [slug, index])),
  ]));
}

function validateConcepts(registry, ordered, positions) {
  const ids = new Set();
  for (const concept of registry) {
    if (!/^[a-z]+(?:-[a-z]+)*$/.test(concept.id) || ids.has(concept.id)) {
      throw new Error(`不正な概念 ID: ${concept.id}`);
    }
    ids.add(concept.id);
    for (const [track, slug] of Object.entries(concept.introducedIn)) {
      if (!positions[track]?.has(slug)) throw new Error(`${concept.id} の学ぶページが見つかりません: ${track}/${slug}`);
    }
    for (const slug of concept.preview ?? []) {
      const track = Object.keys(positions).find((key) => positions[key].has(slug));
      const introduction = concept.introducedIn[track];
      if (!introduction || positions[track].get(slug) >= positions[track].get(introduction)) {
        throw new Error(`${concept.id} の予告ページは学ぶページより前に置きます: ${slug}`);
      }
      const page = ordered[track][positions[track].get(slug)];
      const base = new URL('https://lesson.invalid/' + slug + '/');
      const links = [...page.prose, ...page.code].flatMap(({ link }) => link ? [link] : []);
      const hasTeachingLink = links.some((link) => {
        const target = URL.parse(link, base);
        return target?.origin === base.origin &&
          target.pathname.replace(/^\/|\/$/g, '') === introduction;
      });
      if (!hasTeachingLink) throw new Error(`${concept.id} の予告ページに学ぶページへのリンクが必要です: ${slug}`);
    }
  }
}

/** Course readings used by these paths, including the tools reviewed in practice. */
export function pathCourseTarget(concept, page) {
  const [path] = page.split('/');
  if (['practice', 'advanced'].includes(path) && ['random', 'json', 'file-io'].includes(concept.id)) {
    return concept.introducedIn.course;
  }
  if (page === 'advanced/03-source-generators' && concept.id === 'regex') {
    return concept.introducedIn.course;
  }
}

// ゲームプログラミングのパターンの「Unity で使う」は、Unity Basics を読んだ人向けです。
// Basics までに学ぶ Unity の概念と、その場で説明する LateUpdate・ScriptableObject を既習とします。
// FixedUpdate はゲームループの回で初めて教えるため、path の学ぶ回に登録します。
const gamePatternsUnityExtras = new Set(['unity-late-update', 'unity-scriptable-object']);

export function pathUnityTarget(concept, page) {
  const gamePatterns = page === 'game-patterns' || page.startsWith('game-patterns/');
  const unityStudio = page === 'unity-studio' || page.startsWith('unity-studio/');
  if (!gamePatterns && !unityStudio) return undefined;
  const target = concept.introducedIn.unity;
  if (!target) return undefined;
  if (target === 'unity' || target.startsWith('unity/basics/') || (gamePatterns && gamePatternsUnityExtras.has(concept.id))) return target;
  return undefined;
}

export function conceptStatus(concept, page, track, positions) {
  const target = concept.introducedIn[track];
  // Unity treats the C# concepts (taught on a path only) as known; check:tiers checks them against
  // C# Associate. A concept that Unity also teaches still follows the Unity order (FixedUpdate).
  if (track === 'unity' && concept.introducedIn.path && !concept.introducedIn.unity) return null;
  if (target && positions[track].get(target) <= positions[track].get(page)) return null;
  // A path can review an explicitly required course before teaching the same tool itself.
  if (track === 'path' && pathCourseTarget(concept, page)) return null;
  if (track === 'path' && pathUnityTarget(concept, page)) return null;
  if (concept.preview?.includes(page)) return null;
  if (target) return { status: 'early', target };
  return {
    status: Object.keys(concept.introducedIn).length ? 'missing-track' : 'untaught',
    target: null,
  };
}

function codeMatches(source, concept, track) {
  const matches = new Map();
  for (const pattern of [...concept.code, ...(concept.trackCode?.[track] ?? [])]) {
    const globalPattern = new RegExp(pattern.source, pattern.flags.replace(/[gy]/g, '') + 'g');
    for (const match of source.matchAll(globalPattern)) {
      const from = match.index + (match[0].length - match[0].trimStart().length);
      const line = source.slice(0, from).split('\n').length;
      if (!matches.has(line)) matches.set(line, match[0].trim());
    }
  }
  return matches;
}

function reportEntry(page, track, source, concept, status, line, match) {
  return {
    track, page: page.slug, file: source.file, line, kind: source.kind,
    concept: concept.id, name: concept.name, ...status, introducedIn: concept.introducedIn, match,
    ...(source.link && { link: source.link }),
    ...(source.referenceLine && { referenceLine: source.referenceLine }),
  };
}

/**
 * Finds the concepts in `applicable` that a page uses. `findings` is code (the strict check),
 * `prose` is wording to review by eye. check-tiers reuses this with its own reading order.
 */
export function scanLesson(page, track, applicable, cache, directory) {
  const code = [...page.code, ...page.references.map((reference) => loadReference(reference, page, cache, directory))];
  const findings = new Map();
  const prose = new Map();
  for (const source of code) {
    // Overview inline labels describe the syllabus. Fenced examples and
    // component code are checked as code even on overview pages.
    const advisory = source.kind === 'inline' && (page.overview || source.link);
    const entries = advisory ? prose : findings;
    const { syntax } = maskCsharp(source.text);
    for (const { concept, result } of applicable) {
      for (const [offset, match] of codeMatches(syntax, concept, track)) {
        const line = source.singleSourceLine ? source.line : source.line + offset - 1;
        const key = JSON.stringify(advisory
          ? [source.file, line, concept.id, source.link ?? '']
          : [source.file, line, concept.id]);
        if (!entries.has(key)) entries.set(key, reportEntry(page, track, source, concept, result, line, match));
      }
    }
  }
  for (const source of page.prose) {
    for (const { concept, result } of applicable) {
      for (const term of concept.terms ?? []) {
        let index = source.text.indexOf(term);
        while (index !== -1) {
          const line = source.singleSourceLine ? source.line : source.line + source.text.slice(0, index).split('\n').length - 1;
          const key = JSON.stringify([source.file, line, concept.id, source.link ?? '']);
          if (!prose.has(key)) prose.set(key, reportEntry(page, track, source, concept, result, line, term));
          index = source.text.indexOf(term, index + term.length);
        }
      }
    }
  }
  const sortEntries = (a, b) => (a.referenceLine ?? a.line) - (b.referenceLine ?? b.line) ||
    a.line - b.line || a.concept.localeCompare(b.concept, 'en');
  return {
    findings: [...findings.values()].sort(sortEntries),
    prose: [...prose.values()].sort(sortEntries),
  };
}

/** Read the same code sources and prose as the checker, for concepts already taught. */
export function usedConcepts(page, track, registry, cache, projectRoot = root) {
  if (!registry.length) return new Set();
  const scan = scanLesson(page, track, registry.map((concept) => ({ concept, result: {} })),
    cache, join(projectRoot, 'code'));
  const inline = new Set(page.code.filter(({ kind }) => kind === 'inline').map(({ text }) => text));
  return new Set([
    ...[...scan.findings, ...scan.prose].map((entry) => entry.concept),
    ...registry.filter(({ peek }) => peek?.some((value) => inline.has(value))).map(({ id }) => id),
  ]);
}

function tally(findings) {
  return {
    early: findings.filter(({ status }) => status === 'early').length,
    missingTrack: findings.filter(({ status }) => status === 'missing-track').length,
    untaught: findings.filter(({ status }) => status === 'untaught').length,
  };
}

export function checkLessons(ordered, registry = concepts) {
  const positions = lessonPositions(ordered);
  validateConcepts(registry, ordered, positions);
  const cache = new Map();
  const findings = [];
  const prose = [];
  const pages = [];
  for (const [track, lessons] of Object.entries(ordered)) {
    for (const page of lessons) {
      const applicable = registry.flatMap((concept) => {
        const result = conceptStatus(concept, page.slug, track, positions);
        return result ? [{ concept, result }] : [];
      });
      const scan = scanLesson(page, track, applicable, cache);
      findings.push(...scan.findings);
      prose.push(...scan.prose);
      pages.push({
        track, page: page.slug, title: page.title, file: page.file,
        fences: page.code.filter(({ kind }) => kind === 'fence').length,
        quizComponents: page.quizCount,
        quizQuestions: page.quizQuestions,
        references: page.references.length,
        ...tally(scan.findings), prose: scan.prose.length,
      });
    }
  }
  return {
    summary: {
      concepts: registry.length,
      pages: pages.length,
      uniqueCodeFiles: cache.size,
      fences: pages.reduce((sum, page) => sum + page.fences, 0),
      quizComponents: pages.reduce((sum, page) => sum + page.quizComponents, 0),
      quizQuestions: pages.reduce((sum, page) => sum + page.quizQuestions, 0),
      references: pages.reduce((sum, page) => sum + page.references, 0),
      ...tally(findings),
      prose: prose.length,
      tracks: Object.fromEntries(Object.keys(ordered).map((track) => [track, {
        pages: ordered[track].length,
        ...tally(findings.filter((entry) => entry.track === track)),
        prose: prose.filter((entry) => entry.track === track).length,
      }])),
    },
    pages,
    findings,
    prose,
  };
}

function markdownCell(value) {
  return String(value).replaceAll('|', '\\|').replace(/\r?\n/g, ' ');
}

export function renderConceptDoc(ordered, registry = concepts) {
  validateConcepts(registry, ordered, lessonPositions(ordered));
  const lines = [
    '# 概念の対応表', '',
    'この表は `src/data/concepts.mjs` から生成します。更新後は `node tools/check-concepts.mjs --write-doc` を実行してください。', '',
    '本文で概念の働きや書き方を説明する最初のページを載せています。コースは独立した順番で読みます。Unity のトラブルを解く実習は Unity Basics 修了を前提とし、そちらの教授回も参照します。総合演習と発展ではコース第4週の Random と JSON、第6週のファイル入出力も使います。ソースジェネレーターでは第7週の正規表現も使います。Unity は学習パスの概念を修得済みとして進みます。ただし、Unity の回でも学ぶ概念(`FixedUpdate` など)は、Unity の読む順で確かめます。', '',
    '教材の検査は `npm run check:concepts` で実行します。`-- --json` を付けると JSON で出力します。`-- --strict` を付けると、コードに先取りまたは学ぶページが未設定の概念がある場合に終了コード 1 を返します。本文の用語は目視確認の候補です。', '',
  ];
  for (const [track, pages] of Object.entries(ordered)) {
    lines.push(`## ${tracks[track]}`, '', '| ページ | このページで初めて学ぶ概念 |', '| --- | --- |');
    for (const page of pages) {
      const names = registry.filter((item) => item.introducedIn[track] === page.slug).map(({ name }) => name);
      const target = posix.relative('docs', page.file);
      lines.push(`| [${markdownCell(page.title)}](${target}) | ${names.length ? markdownCell(names.join('、')) : '—'} |`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

export function renderReport(report) {
  const { summary, pages, findings, prose } = report;
  const lines = [
    '# 教材の概念チェック', '',
    `${summary.pages} ページ、${summary.concepts} 概念、C# コードブロック ${summary.fences} 件、クイズ ${summary.quizComponents} 組 ${summary.quizQuestions} 問、外部 C# 参照 ${summary.references} 件（${summary.uniqueCodeFiles} ファイル）。`, '',
    'コードの件数はページ・ファイル・行・概念ごとに集計します。本文の用語と概要ページに並ぶ構文名は文脈を目視確認する候補です。', '',
    '同じ列の後続ページで教える場合は「先取り」、別の列にだけ学ぶページがある場合は「この列で未教授」と表示します。総合演習と発展ではコース第4週の Random と JSON、第6週のファイル入出力も既習とします。ソースジェネレーターでは第7週の正規表現も使います。Unity では学習パスの内容を既習とします(Unity の回でも教える概念は、Unity の読む順で数えます)。ゲームプログラミングのパターンと Unity のトラブルを解く実習では、Unity Basics までの Unity の概念を既習とします。ゲームプログラミングのパターンでは、その場で説明する LateUpdate・ScriptableObject も使います。FixedUpdate はゲームループの回で学びます。', '',
    '| 列 | ページ数 | 先取り | この列で未教授 | 全列で未教授 | 用語の要確認 |',
    '| --- | ---: | ---: | ---: | ---: | ---: |',
  ];
  for (const [track, counts] of Object.entries(summary.tracks)) {
    lines.push(`| ${tracks[track]} | ${counts.pages} | ${counts.early} | ${counts.missingTrack} | ${counts.untaught} | ${counts.prose} |`);
  }
  lines.push('', '## 先取りが多いページ', '', '| 列 | ページ | 先取り |', '| --- | --- | ---: |');
  const ranking = pages.filter(({ early }) => early).sort((a, b) => b.early - a.early).slice(0, 10);
  for (const page of ranking) lines.push(`| ${tracks[page.track]} | \`${page.page}\` | ${page.early} |`);

  const missing = new Map();
  for (const entry of [...findings, ...prose].filter(({ status }) => status === 'untaught')) {
    if (!missing.has(entry.concept)) missing.set(entry.concept, entry.name);
  }
  lines.push('', '## どの列にも学ぶページがない概念', '', missing.size ? [...missing.values()].join('、') : '該当なし。');

  const labels = { early: '先取り', 'missing-track': 'この列で未教授', untaught: '全列で未教授' };
  for (const [heading, entries] of [['コードの検出結果', findings], ['本文の用語（要確認）', prose]]) {
    lines.push('', `## ${heading}`, '');
    if (!entries.length) lines.push('該当なし。');
    let previousPage;
    for (const entry of entries) {
      if (entry.page !== previousPage) {
        lines.push('', `### ${tracks[entry.track]} / \`${entry.page}\``, '');
        previousPage = entry.page;
      }
      const elsewhere = Object.entries(entry.introducedIn)
        .map(([track, slug]) => `${tracks[track]} \`${slug}\``).join('、');
      const target = entry.target ? ` → \`${entry.target}\`` : elsewhere ? `（${elsewhere}）` : '';
      const link = entry.link ? ` / リンク先 \`${entry.link}\`` : '';
      lines.push(`- \`${entry.file}:${entry.line}\` ${kinds[entry.kind] ?? ''} ${entry.name} — ${labels[entry.status]}${target}${link}`);
    }
  }
  return lines.join('\n') + '\n';
}

function main(args) {
  const flags = new Set(args);
  for (const flag of flags) {
    if (!['--json', '--strict', '--write-doc'].includes(flag)) throw new Error(`不明なオプション: ${flag}`);
  }
  const ordered = loadLessons();
  if (flags.has('--write-doc')) {
    writeFileSync(join(root, 'docs/CONCEPTS.md'), renderConceptDoc(ordered), 'utf8');
    if (!flags.has('--json') && !flags.has('--strict')) {
      console.log('docs/CONCEPTS.md を生成しました。');
      return;
    }
  }
  const report = checkLessons(ordered);
  process.stdout.write(flags.has('--json') ? JSON.stringify(report, null, 2) + '\n' : renderReport(report));
  if (flags.has('--strict') && report.findings.length) process.exitCode = 1;
}

if (isMain(import.meta)) {
  main(process.argv.slice(2));
}
