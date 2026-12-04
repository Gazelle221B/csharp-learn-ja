import { extractText } from './context.mjs';

export interface PageContext {
  title: string;
  description: string;
  objectives: string[];
  path: string;
  learnedTitles: string[];
  concepts?: string[];
  body: string;
}

interface TextTree {
  text?: string;
  children?: TextTree[];
  exclude?: boolean;
  hidden?: boolean;
}

const excluded = '[data-ai-exclude],template,script,style,button:not([data-nav-recap]),.nav-recap-mark,input,textarea,select,learn-code,cs-learn-viz,footer,.not-content,.sr-only,[data-explanation],[data-quiz-status],[data-quiz-summary],[data-question-number],[data-quiz-complete]';
const blockTags = new Set(['P', 'DIV', 'SECTION', 'LI', 'UL', 'OL', 'PRE', 'H1', 'H2', 'H3', 'H4', 'TABLE', 'TR', 'BR', 'FIELDSET', 'LEGEND']);

function isHidden(element: HTMLElement) {
  const style = getComputedStyle(element);
  return element.hidden || element.getAttribute('aria-hidden') === 'true' || style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse';
}

function isInsideClosedDetails(node: Node) {
  let parent = node.parentElement;
  while (parent) {
    if (parent.matches('details:not([open])') && !parent.querySelector(':scope > summary')?.contains(node)) return true;
    parent = parent.parentElement;
  }
  return false;
}

function textTree(node: Node): TextTree {
  if (isInsideClosedDetails(node)) return { hidden: true };
  if (node.nodeType === Node.TEXT_NODE) return { text: node.textContent ?? '' };
  if (!(node instanceof HTMLElement)) return { exclude: true };
  if (node.matches(excluded)) return { exclude: true };
  if (isHidden(node)) return { hidden: true };
  const children = Array.from(node.childNodes, textTree);
  if (blockTags.has(node.tagName)) children.push({ text: '\n' });
  return { children };
}

export function readPageContext(): PageContext {
  const metadata = document.querySelector<HTMLScriptElement>('script[data-ai-page]');
  const data = metadata ? JSON.parse(metadata.textContent ?? '{}') : {};
  const root = document.querySelector('.sl-markdown-content');
  return {
    title: data.title ?? document.querySelector('h1')?.textContent ?? document.title,
    description: data.description ?? '',
    objectives: data.objectives ?? [],
    path: location.pathname,
    learnedTitles: data.learnedTitles ?? [],
    concepts: data.concepts,
    body: root ? extractText(textTree(root)) : '',
  };
}

export function getSelectedText(): string {
  const selection = window.getSelection();
  if (!selection?.rangeCount || selection.isCollapsed) return '';
  const range = selection.getRangeAt(0);
  const root = document.querySelector('main') ?? document.querySelector('.sl-markdown-content');
  if (!root || !root.contains(range.commonAncestorContainer)) return '';
  // Read text nodes in their original location so an answer ancestor cannot be lost by cloning.
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const parts: string[] = [];
  let node: Node | null;
  while ((node = walker.nextNode())) {
    if (!range.intersectsNode(node)) continue;
    if (isInsideClosedDetails(node)) continue;
    let parent = node.parentElement;
    let allowed = true;
    while (parent && parent !== root) {
      if (parent.matches(excluded) || isHidden(parent)) { allowed = false; break; }
      parent = parent.parentElement;
    }
    if (!allowed) continue;
    const start = node === range.startContainer ? range.startOffset : 0;
    const end = node === range.endContainer ? range.endOffset : node.textContent?.length;
    parts.push(node.textContent?.slice(start, end) ?? '');
  }
  return parts.join('').trim().slice(0, 24000);
}
