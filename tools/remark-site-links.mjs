// Links written with the old fixed base, kept working for branches made before the base became configurable.
const legacyBase = '/csharp-learn-ja';

export function remarkSiteLinks({ base }) {
  const prefix = base.replace(/\/$/, '');

  function visit(node) {
    // CSS :only-child also matches links surrounded by text. Mark a link that really is
    // the whole paragraph so giving it a full touch target never splits a sentence.
    if (node.type === 'paragraph' && node.children.length === 1 && node.children[0].type === 'link') {
      node.data ??= {};
      node.data.hProperties ??= {};
      node.data.hProperties['data-standalone-link'] = '';
    }
    // Root-relative Markdown links are relative to the learning site.
    if ((node.type === 'link' || node.type === 'definition') &&
        node.url.startsWith('/') && !node.url.startsWith('//')) {
      const path = node.url.startsWith(legacyBase + '/') ? node.url.slice(legacyBase.length) : node.url;
      node.url = prefix + path;
    }
    node.children?.forEach(visit);
  }

  return visit;
}
