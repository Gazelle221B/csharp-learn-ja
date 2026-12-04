import { getNavigationData, teachingHref } from './navigation-data.mjs';
import { conceptRecaps } from '../src/data/concept-recaps.mjs';

const excludedNames = new Set(['Quiz', 'Exercise', 'Problem', 'Checkpoint', 'LearningCheckpoint', 'summary', 'pre', 'a', 'button', 'script', 'style', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6']);
const excludedTypes = new Set(['heading', 'code', 'link', 'linkReference', 'definition', 'yaml', 'mdxjsEsm']);

function attribute(name, value) {
  return { type: 'mdxJsxAttribute', name, value };
}

function element(name, properties, children = [], flow = false) {
  return {
    type: flow ? 'mdxJsxFlowElement' : 'mdxJsxTextElement', name,
    attributes: Object.entries(properties).map(([key, value]) => attribute(key, value)), children,
  };
}

function text(value) {
  return { type: 'text', value };
}

function nodeText(node) {
  return node.value ?? (node.children ?? []).map(nodeText).join('');
}

function excluded(node) {
  if (excludedTypes.has(node.type) || excludedNames.has(node.name ?? node.data?.hName)) return true;
  const attributes = Array.isArray(node.attributes) ? node.attributes
    : Object.entries(node.data?.hProperties ?? node.attributes ?? {}).map(([name, value]) => ({ name, value }));
  return attributes.some(({ name, value }) =>
    name === 'data-ai-exclude' || name === 'data-checkpoint'
    || (['class', 'className'].includes(name) && typeof value === 'string'
      && /(?:^|\s)(?:tldr|module-overview|map-checkpoint)(?:\s|$)/.test(value))
    || (name === 'aria-label' && ['30秒まとめ', '学習目標', 'モジュール情報', 'ここまでの整理'].includes(value)));
}

/**
 * Prior is already ordered from the oldest teaching page to the newest one.
 * Keep a concept's first eligible occurrence before applying the paragraph budget.
 */
export function addConceptRecaps(tree, prior, recaps, base = '/csharp-learn-ja') {
  const first = new Map();
  const available = prior.filter(({ concept }) => recaps[concept.id]?.recap?.trim());
  function visit(node, block) {
    // Prune the entire subtree so nested paragraphs cannot re-enable recaps.
    if (excluded(node)) return;
    if (node.type === 'paragraph' || node.type === 'tableCell' || ['p', 'li', 'td', 'th'].includes(node.name)
      || (node.type === 'listItem' && !node.children?.some((child) => child.type === 'paragraph'))) block = node;
    const inlineCode = node.type === 'inlineCode' || node.name === 'code';
    if (block && (inlineCode || node.type === 'text')) {
      const value = nodeText(node);
      for (const item of available) {
        if (first.has(item.concept.id)) continue;
        const terms = inlineCode ? item.concept.peek ?? [] : item.concept.terms ?? [];
        const matches = terms.flatMap((term) => {
          const index = inlineCode ? (value === term ? 0 : -1) : value.indexOf(term);
          return index < 0 ? [] : [{ term, index }];
        }).sort((a, b) => a.index - b.index || b.term.length - a.term.length);
        if (matches.length) first.set(item.concept.id, { item, node, block, inlineCode, ...matches[0] });
      }
    }
    if (inlineCode) return;
    for (const child of node.children ?? []) visit(child, block);
  }
  visit(tree);
  const selected = [];
  const occupied = new Set();
  for (const { concept } of available) {
    const match = first.get(concept.id);
    if (!match || occupied.has(match.block)) continue;
    selected.push(match);
    occupied.add(match.block);
    if (selected.length === 8) break;
  }
  for (const { item: { concept }, node, term, index, inlineCode } of selected) {
    const trigger = element('button', {
      type: 'button', class: 'nav-recap-trigger', 'data-nav-recap': concept.id,
      popovertarget: `nav-recap-${concept.id}`, 'aria-haspopup': 'dialog',
      'aria-label': `「${term}」をおさらい`,
    }, [inlineCode ? { ...node } : text(term),
      element('span', { 'aria-hidden': 'true', 'data-pagefind-ignore': '', class: 'nav-recap-mark' }, [text('?')])]);
    function replace(parent) {
      if (!parent.children) return false;
      const offset = parent.children.indexOf(node);
      if (offset !== -1) {
        const replacements = inlineCode ? [trigger] : [
          text(node.value.slice(0, index)), trigger, text(node.value.slice(index + term.length)),
        ].filter((part) => part.type !== 'text' || part.value);
        parent.children.splice(offset, 1, ...replacements);
        return true;
      }
      return parent.children.some(replace);
    }
    replace(tree);
  }
  for (const { item: { concept, target } } of selected) {
    const recap = recaps[concept.id];
    const titleId = `nav-recap-title-${concept.id}`;
    const href = teachingHref(target, base);
    tree.children.push(element('aside', {
      id: `nav-recap-${concept.id}`, popover: 'auto', role: 'dialog',
      'aria-labelledby': titleId, 'data-nav-card': concept.id, 'data-ai-exclude': '', 'data-pagefind-ignore': '', class: 'nav-recap-card',
    }, [
      element('p', { id: titleId, class: 'nav-recap-title' }, [text(concept.name)], true),
      element('p', {}, [text(recap.recap)], true),
      ...(recap.example ? [element('pre', {}, [element('code', {}, [text(recap.example)])], true)] : []),
      element('a', { href, 'data-nav-detour': '' }, [text(`📖 学んだページで見る: ${target.title}${target.heading ? ` › ${target.heading}` : ''}`)], true),
      element('button', { type: 'button', class: 'learn-button', popovertarget: `nav-recap-${concept.id}`, popovertargetaction: 'hide' }, [text('閉じる')], true),
    ], true));
  }
  return selected.map(({ item }) => item.concept.id);
}

export function remarkConceptRecaps({ base = '' } = {}) {
  return (tree, file) => {
    const match = (file.path ?? '').replaceAll('\\', '/').match(/\/src\/content\/docs\/(.+)\.mdx?$/);
    if (!match) return;
    const slug = match[1].replace(/\/index$/, '').replace(/^index$/, '');
    const prior = getNavigationData().byPage.get(slug)?.prior ?? [];
    addConceptRecaps(tree, prior, conceptRecaps, base);
    if (file.path.endsWith('.md')) {
      // Plain Markdown uses remark-rehype's element metadata instead of MDX JSX.
      function visit(node) {
        if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
          node.type = 'paragraph';
          node.data = { hName: node.name, hProperties: Object.fromEntries(node.attributes.map(({ name, value }) => [name, value])) };
          delete node.name;
          delete node.attributes;
        }
        node.children?.forEach(visit);
      }
      visit(tree);
    }
  };
}
