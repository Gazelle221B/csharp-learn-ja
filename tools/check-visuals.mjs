import { readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createProcessor } from '@mdx-js/mdx';
import remarkFrontmatter from 'remark-frontmatter';

const root = fileURLToPath(new URL('../', import.meta.url));
const processors = Object.fromEntries(['md', 'mdx'].map((format) => [format,
  createProcessor({ format, remarkPlugins: [remarkFrontmatter] }),
]));
// Components that render a teaching diagram in this site's page body.
const visualComponents = new Set(['Viz', 'KnowledgeMap', 'PathLessonMap', 'Image', 'Picture']);

/** Inspect rendered content, excluding code examples, imports and MDX expressions. */
export function hasVisual(source, file = 'page.mdx') {
  const format = file.endsWith('.md') ? 'md' : 'mdx';
  const tree = processors[format].parse(source);
  const definitions = new Map();
  function collect(node) {
    if (node.type === 'definition') definitions.set(node.identifier.toLowerCase(), node.url);
    for (const child of node.children ?? []) collect(child);
  }
  collect(tree);

  function visit(node) {
    if (node.type === 'image') return Boolean(node.url);
    if (node.type === 'imageReference') return Boolean(definitions.get(node.identifier.toLowerCase()));
    if (['code', 'inlineCode', 'yaml', 'mdxjsEsm', 'mdxFlowExpression', 'mdxTextExpression'].includes(node.type)) return false;
    if (node.type === 'html') {
      const html = node.value.replace(/<!--[\s\S]*?-->/g, '');
      return /<(?:img|svg)(?=[\s/>])/i.test(html);
    }
    if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
      if (visualComponents.has(node.name) || node.name === 'img' || node.name === 'svg') return true;
    }
    return (node.children ?? []).some(visit);
  }
  return visit(tree);
}

/** Every exception names one existing page and is removed when its visual is added. */
export function checkVisuals(pages, pending) {
  const errors = [];
  if (!Array.isArray(pending) || pending.some((file) => typeof file !== 'string')) {
    return ['visual-pending.json はページの相対パスの配列にしてください。'];
  }
  const deferred = new Set();
  for (const file of pending) {
    if (deferred.has(file)) errors.push(`後で対応するページが重複しています: ${file}`);
    deferred.add(file);
    if (!pages.has(file)) errors.push(`後で対応するページが存在しません: ${file}`);
    else if (pages.get(file)) errors.push(`絵があるので後で対応する一覧から削除してください: ${file}`);
  }
  for (const [file, visual] of pages) {
    if (!visual && !deferred.has(file)) errors.push(`絵がありません: ${file}`);
  }
  return errors;
}

export function scanPages(projectRoot = root) {
  const directory = join(projectRoot, 'src/content/docs');
  return new Map(readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.mdx?$/.test(entry.name))
    .map((entry) => {
      const absolute = join(entry.parentPath, entry.name);
      const file = relative(directory, absolute).split(sep).join('/');
      try {
        return [file, hasVisual(readFileSync(absolute, 'utf8'), file)];
      } catch (error) {
        throw new Error(`${file}: ページの図を検査できません。${error.message}`, { cause: error });
      }
    }).sort(([a], [b]) => a.localeCompare(b, 'en')));
}

function main() {
  const pages = scanPages();
  const pending = JSON.parse(readFileSync(join(root, 'tools/visual-pending.json'), 'utf8'));
  const errors = checkVisuals(pages, pending);
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
    return;
  }
  console.log(`図の点検 OK: ${pages.size} ページ、絵あり ${[...pages.values()].filter(Boolean).length}、後で対応 ${pending.length}。`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
