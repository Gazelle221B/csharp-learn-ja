import { isMain } from './is-main.mjs';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createProcessor } from '@mdx-js/mdx';
import remarkFrontmatter from 'remark-frontmatter';

const root = fileURLToPath(new URL('../', import.meta.url));
const processors = Object.fromEntries(['md', 'mdx'].map((format) => [format,
  createProcessor({ format, remarkPlugins: [remarkFrontmatter] }),
]));
// Components that render a teaching diagram in this site's page body.
const visualComponents = new Set(['Viz', 'KnowledgeMap', 'PathLessonMap', 'LearningPathMap', 'TierCards', 'DrillMap', 'MediaFigure', 'Image', 'Picture']);
// Attribute that must be non-empty for the element to draw anything.
const requiredAttribute = { Viz: 'id', MediaFigure: 'id', Image: 'src', Picture: 'src', img: 'src' };
const svgShapes = new Set(['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'text', 'image', 'use']);
const svgShapePattern = /<(?:path|rect|circle|ellipse|line|polyline|polygon|text|image|use)(?=[\s/>])/i;

function attribute(node, name) {
  const found = node.attributes?.find((item) => item.type === 'mdxJsxAttribute' && item.name === name);
  if (!found) return undefined;
  // An expression such as src={picture} counts when it is not empty.
  return typeof found.value === 'string' ? found.value.trim() : found.value?.value?.trim();
}

function hasSvgShape(node) {
  return (node.children ?? []).some((child) =>
    ((child.type === 'mdxJsxFlowElement' || child.type === 'mdxJsxTextElement') && svgShapes.has(child.name))
    || hasSvgShape(child));
}

/** Raw HTML: an <img> needs a non-empty src, an <svg> needs something to draw. */
function htmlHasVisual(html) {
  for (const [tag] of html.matchAll(/<img\b[^>]*>/gi)) {
    if (/\ssrc\s*=\s*(?:"\s*[^"\s][^"]*"|'\s*[^'\s][^']*'|[^\s"'>]+)/i.test(tag)) return true;
  }
  for (const [svg] of html.matchAll(/<svg\b[\s\S]*?<\/svg>/gi)) {
    if (svgShapePattern.test(svg)) return true;
  }
  return false;
}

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
      return htmlHasVisual(html);
    }
    if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
      if (node.name === 'svg') return hasSvgShape(node);
      if (visualComponents.has(node.name) || node.name === 'img') {
        const required = requiredAttribute[node.name];
        return !required || Boolean(attribute(node, required));
      }
    }
    const children = node.children ?? [];
    // Inline HTML splits <svg>…</svg> into several sibling nodes; judge them together.
    const inlineHtml = children.filter((child) => child.type === 'html').map((child) => child.value).join('');
    if (inlineHtml && htmlHasVisual(inlineHtml.replace(/<!--[\s\S]*?-->/g, ''))) return true;
    return children.some(visit);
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

if (isMain(import.meta)) main();
