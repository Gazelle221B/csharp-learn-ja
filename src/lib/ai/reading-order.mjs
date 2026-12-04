import { paths } from '../paths.mjs';

/** Course weeks form their own sequence. Learning paths follow paths.mjs. */
export function learnedTitles(entries, currentId) {
  const course = currentId.startsWith('course');
  const sequence = paths.filter(({ slug }) => course ? slug === 'course' : slug !== 'course');
  const ordered = [];
  function appendDirectory(directory) {
    const index = entries.find(({ id }) => id === directory);
    if (index) ordered.push(index);
    const children = entries.filter(({ id }) => id.startsWith(`${directory}/`) && !id.slice(directory.length + 1).includes('/'));
    children.sort((a, b) => (a.data.sidebar?.order ?? Infinity) - (b.data.sidebar?.order ?? Infinity) || a.id.localeCompare(b.id, 'ja', { numeric: true }));
    for (const child of children) {
      ordered.push(child);
      const descendants = entries.filter(({ id }) => id.startsWith(`${child.id}/`));
      descendants.sort((a, b) => (a.data.sidebar?.order ?? Infinity) - (b.data.sidebar?.order ?? Infinity) || a.id.localeCompare(b.id, 'ja', { numeric: true }));
      ordered.push(...descendants);
    }
  }
  for (const { slug } of sequence) appendDirectory(slug);
  const current = ordered.findIndex(({ id }) => id === currentId);
  return current < 0 ? entries.filter(({ id }) => id === currentId).map(({ data }) => data.title) : ordered.slice(0, current + 1).map(({ data }) => data.title);
}
