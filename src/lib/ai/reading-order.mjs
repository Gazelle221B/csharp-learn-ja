import { paths } from '../paths.mjs';

/** Course weeks form their own sequence. Learning paths follow paths.mjs. */
export function learnedTitles(entries, currentId) {
  const course = currentId === 'course' || currentId.startsWith('course/');
  const sequence = paths.filter(({ slug }) => course ? slug === 'course' : slug !== 'course');
  const ordered = [];
  function appendDirectory(directory, pages) {
    const index = pages.find(({ id }) => id === directory);
    if (index) ordered.push(index);
    const children = new Map();
    for (const page of pages) {
      if (page === index) continue;
      const child = `${directory}/${page.id.slice(directory.length + 1).split('/')[0]}`;
      if (!children.has(child)) children.set(child, { id: child, pages: [], order: Infinity });
      const group = children.get(child);
      group.pages.push(page);
      // Sidebar groups inherit the lowest order of their contained pages.
      group.order = Math.min(group.order, page.data.sidebar?.order ?? Infinity);
    }
    const sorted = [...children.values()].sort((a, b) => a.order - b.order || a.id.localeCompare(b.id, 'ja', { numeric: true }));
    for (const child of sorted) appendDirectory(child.id, child.pages);
  }
  for (const { slug } of sequence) appendDirectory(slug, entries.filter(({ id }) => id === slug || id.startsWith(`${slug}/`)));
  const current = ordered.findIndex(({ id }) => id === currentId);
  return current < 0 ? entries.filter(({ id }) => id === currentId).map(({ data }) => data.title) : ordered.slice(0, current + 1).map(({ data }) => data.title);
}
