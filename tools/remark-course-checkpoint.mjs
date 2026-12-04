import { createProcessor } from '@mdx-js/mdx';

const snippet = [
  'import LearningCheckpoint from "/src/components/Checkpoint.astro";',
  '',
  '<LearningCheckpoint />',
].join('\n');

export function remarkCourseCheckpoint() {
  const processor = createProcessor();
  return (tree, file) => {
    if (!/[/\\]src[/\\]content[/\\]docs[/\\]course[/\\]week\d+[/\\]index\.mdx?$/.test(file.path ?? '')) return;

    // Keep the existing heading in MDX so Starlight still discovers it for the table of contents.
    const before = tree.children.findIndex((node) => node.type === 'heading' && node.depth === 2
      && node.children.some((child) => child.type === 'text' && child.value === '今週の課題'));
    if (file.path.endsWith('.md')) {
      tree.children.splice(before === -1 ? tree.children.length : before, 0,
        { type: 'html', value: '<div data-course-checkpoint></div>' });
      return;
    }
    const [declaration, checkpoint] = processor.parse(snippet).children;
    tree.children.splice(before === -1 ? tree.children.length : before, 0, checkpoint);
    tree.children.unshift(declaration);
  };
}
