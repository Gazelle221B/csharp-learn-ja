import { createProcessor } from '@mdx-js/mdx';
import remarkFrontmatter from 'remark-frontmatter';

const processor = createProcessor({ remarkPlugins: [remarkFrontmatter] });

/** Read lesson content without evaluating MDX or JavaScript expressions. */
export function parseLesson(source, file) {
  const tree = processor.parse(source);
  const lesson = {
    title: '', draft: false, order: Number.MAX_SAFE_INTEGER, code: [], prose: [], references: [], headings: [],
    quizCount: 0, quizQuestions: 0, quizPrompts: [],
  };
  const definitions = new Map();

  function headingText(node) {
    // Headings such as `List&lt;T&gt;` render as `List<T>`, which is also what Starlight slugs.
    const text = ['text', 'inlineCode', 'mdxTextExpression'].includes(node.type)
      ? node.value : (node.children ?? []).map(headingText).join('');
    return text.replace(/&(lt|gt|amp|quot|#39);/g, (_, name) => ({ lt: '<', gt: '>', amp: '&', quot: '"', '#39': "'" })[name]);
  }

  function fail(node, message) {
    const line = node.position?.start.line ?? node.loc?.start.line ?? 1;
    throw new Error(`${file}:${line}: ${message}`);
  }

  function entry(text, line, kind, link) {
    return { file, line, text, kind, ...(link ? { link } : {}) };
  }

  function addRichText(text, line, kind) {
    lesson.prose.push(entry(text, line, kind));
    for (const match of text.matchAll(/`([^`]+)`/g)) {
      lesson.code.push(entry(match[1], line + text.slice(0, match.index).split('\n').length - 1, kind));
    }
  }

  function expression(attribute, owner) {
    const body = attribute?.value?.data?.estree?.body;
    if (body?.length !== 1 || body[0].type !== 'ExpressionStatement') {
      fail(owner, `Cannot read ${owner.name}.${attribute?.name ?? 'missing attribute'} as a static expression`);
    }
    return body[0].expression;
  }

  function stringValue(node, owner) {
    if (node?.type === 'Literal' && typeof node.value === 'string') return node.value;
    if (node?.type === 'TemplateLiteral' && node.expressions.length === 0) return node.quasis[0].value.cooked;
    fail(node ?? owner, `Cannot read ${owner.name} text as a static string`);
  }

  function addString(node, owner, kind) {
    // Escaped \n in a JS literal is displayed as a newline but occupies one source line.
    const text = stringValue(node, owner);
    const physicalLine = node.loc?.start.line ?? owner.position.start.line;
    const singleSourceLine = node.loc?.end.line === physicalLine;
    const item = { ...entry(text, physicalLine, kind), singleSourceLine };
    lesson.prose.push(item);
    const raw = source.slice(node.start, node.end);
    let rawCursor = node.type === 'TemplateLiteral' ? 1 : 0;
    for (const match of text.matchAll(/`([^`]+)`/g)) {
      // Find delimiters in the original literal so escaped line breaks never
      // shift the reported line. Skip the opening delimiter of template literals.
      const opening = raw.indexOf('`', rawCursor);
      const closing = raw.indexOf('`', opening + 1);
      const line = physicalLine + raw.slice(0, Math.max(0, opening)).split('\n').length - 1;
      lesson.code.push({ ...entry(match[1], line, kind), singleSourceLine });
      rawCursor = Math.max(rawCursor, closing + 1);
    }
    const unmarked = text.replace(/`[^`]+`/g, (span) => span.replace(/[^\r\n]/g, ' '));
    // Some quiz explanations and hints show calls or expressions without backticks.
    if (/\b\w+\.\w+\s*\(|\b(?:for|foreach|if|while|switch|using)\s*\(|\bnew\s+\w+(?:<[^>\n]+>)?\s*\(|=>/.test(unmarked)) {
      lesson.code.push({ ...entry(unmarked, physicalLine, kind), singleSourceLine });
    }
    return item;
  }

  function attributes(node) {
    return new Map((node.attributes ?? []).filter((attribute) => attribute.type === 'mdxJsxAttribute')
      .map((attribute) => [attribute.name, attribute]));
  }

  function readReference(node, attrs, name, kind) {
    const attribute = attrs.get(name);
    let value = attribute?.value;
    if (typeof value !== 'string') value = stringValue(expression(attribute, node), node);
    if (!value || !value.endsWith('.cs')) fail(node, `Invalid ${node.name}.${name} C# file reference`);
    lesson.references.push({ path: value, kind, line: attribute.position?.start.line ?? node.position.start.line });
  }

  function readQuiz(node, attrs) {
    const questions = expression(attrs.get('questions'), node);
    if (questions.type !== 'ArrayExpression') fail(node, 'Quiz.questions must be a static array');
    lesson.quizCount++;
    for (const question of questions.elements) {
      if (question?.type !== 'ObjectExpression') fail(node, 'Quiz question must be a static object');
      const fields = new Map();
      for (const property of question.properties) {
        if (property.type !== 'Property' || property.computed || property.method) {
          fail(node, 'Quiz question contains an unsupported property');
        }
        fields.set(property.key.name ?? property.key.value, property.value);
      }
      lesson.quizPrompts.push(addString(fields.get('q'), node, 'quiz'));
      const choices = fields.get('choices');
      if (choices?.type !== 'ArrayExpression') fail(node, 'Quiz.choices must be a static array');
      for (const choice of choices.elements) addString(choice, node, 'quiz');
      addString(fields.get('explain'), node, 'quiz');
      lesson.quizQuestions++;
    }
  }

  function readComponent(node) {
    const attrs = attributes(node);
    if (node.name === 'Run') readReference(node, attrs, 'src', 'run');
    if (node.name === 'Exercise' || node.name === 'Problem') {
      readReference(node, attrs, 'starter', 'starter');
      readReference(node, attrs, 'solution', 'solution');
      const hints = attrs.get('hints');
      if (hints) {
        const array = expression(hints, node);
        if (array.type !== 'ArrayExpression') fail(node, `${node.name}.hints must be a static array`);
        for (const hint of array.elements) addString(hint, node, 'hint');
      }
    }
    if (node.name === 'Quiz') readQuiz(node, attrs);
    for (const name of ['caption', 'title']) {
      const attribute = attrs.get(name);
      if (typeof attribute?.value === 'string') addRichText(attribute.value, attribute.position.start.line, 'attribute');
    }
  }

  function visit(node, link) {
    if (node.type === 'yaml') {
      lesson.draft = /^draft:\s*true\s*(?:#.*)?$/m.test(node.value);
      const title = node.value.match(/^title:\s*(.+)$/m)?.[1];
      if (title) lesson.title = title.trim().replace(/^(['"])(.*)\1$/, '$2');
      const sidebar = node.value.match(/^sidebar:\s*\r?\n((?:[ \t]+[^\n]*(?:\n|$))*)/m)?.[1];
      const order = sidebar?.match(/^\s+order:\s*(-?\d+(?:\.\d+)?)\s*$/m)?.[1];
      if (order !== undefined) lesson.order = Number(order);
      return;
    }
    if (node.type === 'mdxjsEsm') {
      for (const statement of node.data?.estree?.body ?? []) {
        if (statement.type !== 'ImportDeclaration' || typeof statement.source.value !== 'string') continue;
        const specifier = statement.source.value;
        if (specifier.endsWith('.cs?raw')) {
          lesson.references.push({ path: specifier.slice(0, -4), kind: 'unity-example', line: statement.loc.start.line });
        }
      }
      return;
    }
    if (node.type === 'definition') return;
    if (node.type === 'heading') lesson.headings.push(headingText(node));
    if (node.type === 'code') {
      if (/^(?:csharp|cs|c#)$/i.test(node.lang ?? '')) {
        lesson.code.push(entry(node.value, node.position.start.line + 1, 'fence'));
      }
      return;
    }
    if (node.type === 'inlineCode') {
      lesson.code.push(entry(node.value, node.position.start.line, 'inline', link));
      return;
    }
    if (node.type === 'text') {
      lesson.prose.push(entry(node.value, node.position.start.line, 'text', link));
      return;
    }
    if (node.type === 'link') link = node.url;
    if (node.type === 'linkReference') link = definitions.get(node.identifier.toLowerCase());
    if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') readComponent(node);
    for (const child of node.children ?? []) visit(child, link);
  }

  for (const node of tree.children) {
    if (node.type === 'definition') definitions.set(node.identifier.toLowerCase(), node.url);
  }
  visit(tree);
  return lesson;
}
