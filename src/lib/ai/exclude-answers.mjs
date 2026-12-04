function nodeText(node) {
  return node.value ?? (node.children ?? []).map(nodeText).join('');
}

/** Mark expected-output blocks while preserving the authored MDX. */
export function excludeAIAnswers() {
  function visit(node, exercise = false, markdown = false) {
    if (markdown && node.type === 'html') {
      node.value = node.value.replace(/<details(?=[\s>])((?:[^>"']|"[^"]*"|'[^']*')*)>(\s*<summary(?=[\s>])(?:[^>"']|"[^"]*"|'[^']*')*>\s*(?:解答(?:例)?|模範解答)\s*<\/summary>)/g,
        (match, attributes, summary) => /\sdata-ai-exclude(?:\s|=|$)/.test(attributes)
          ? match : `<details${attributes} data-ai-exclude>${summary}`);
    }
    if (!node.children) return;
    if (node.name === 'details') {
      const summary = node.children.find((child) => child.name === 'summary');
      if (summary && /^(?:解答(?:例)?|模範解答)$/.test(nodeText(summary).trim())) {
        node.attributes.push({ type: 'mdxJsxAttribute', name: 'data-ai-exclude', value: '' });
      }
    }
    const insideExercise = exercise || node.name === 'Exercise';
    let output = false;
    node.children = node.children.map((child) => {
      if (child.type === 'paragraph' || child.type === 'heading') {
        const text = nodeText(child).trim();
        output = /^(?:期待(?:される|する)?出力|出力(?:例)?)[：:]?$/.test(text);
      }
      if (child.type === 'code' && (output || (insideExercise && (!child.lang || child.lang === 'text')))) {
        output = false;
        if (markdown) {
          return { type: 'paragraph', data: { hName: 'div', hProperties: { 'data-ai-exclude': '' } }, children: [child] };
        }
        return {
          type: 'mdxJsxFlowElement', name: 'div',
          attributes: [{ type: 'mdxJsxAttribute', name: 'data-ai-exclude', value: '' }],
          children: [child],
        };
      }
      visit(child, insideExercise, markdown);
      return child;
    });
  }
  return (tree, file) => {
    visit(tree, false, /\.md$/.test(file?.path ?? ''));
  };
}
