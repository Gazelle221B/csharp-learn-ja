import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import starlight from '@astrojs/starlight';
import { paths } from './src/lib/paths.mjs';
import { tiers } from './src/data/tiers.mjs';
import { tierFamily } from './src/lib/tier-model.mjs';
import { remarkCourseCheckpoint } from './tools/remark-course-checkpoint.mjs';
import { excludeAIAnswers } from './src/lib/ai/exclude-answers.mjs';
import { remarkConceptRecaps } from './tools/remark-concept-recaps.mjs';
import { remarkSiteLinks } from './tools/remark-site-links.mjs';

const base = process.env.SITE_BASE ?? '/csharp-learn-ja';

function keepEmptyCodeBlocks() {
  /** @param {import('mdast').Nodes} node */
  function visit(node) {
    // Expressive Code expects a text node even when an example shows empty input.
    if (node.type === 'code' && node.value === '') node.value = '\n';
    if ('children' in node) node.children.forEach(visit);
  }
  return visit;
}

export default defineConfig({
  site: process.env.SITE_URL ?? 'https://gazelle221b.github.io',
  base,
  trailingSlash: 'always',
  compressHTML: true,
  scopedStyleStrategy: 'where',
  markdown: {
    processor: unified({
      gfm: true,
      remarkPlugins: [
        keepEmptyCodeBlocks,
        remarkCourseCheckpoint,
        excludeAIAnswers,
        [remarkSiteLinks, { base }],
        [remarkConceptRecaps, { base }],
      ],
    }),
  },
  integrations: [
    starlight({
      title: 'C# ラーニング',
      defaultLocale: 'root',
      locales: { root: { label: '日本語', lang: 'ja' } },
      sidebar: [
        { label: '毎日5問の C#', slug: 'drill' },
        // The three C# courses, then the Unity courses (optional) as a small closed group under them (Issue #128).
        { label: '3つのコース', items: [
          ...tiers.filter((tier) => tierFamily(tier) === 'csharp').map(({ slug, title }) => ({ label: title, slug })),
          { label: 'Unity 版(任意)', collapsed: true,
            items: tiers.filter((tier) => tierFamily(tier) === 'unity').map(({ slug, title }) => ({ label: title, slug })) },
        ] },
        ...[...paths.filter(({ slug }) => slug === 'course'), ...paths.filter(({ slug }) => slug !== 'course')]
          .map(({ slug, title }) => ({ label: title, collapsed: true, items: [{ autogenerate: { directory: slug } }] })),
        { label: '知識マップ', slug: 'map' },
        { label: '用語集', slug: 'glossary' },
        { label: 'リファレンス', collapsed: true, items: [{ autogenerate: { directory: 'reference' } }] },
        { label: 'このサイトについて', slug: 'about' },
      ],
      customCss: ['./src/styles/site.css', './src/styles/progress-map.css', './src/styles/recap-card.css'],
      routeMiddleware: './src/components/referencesRouteData.ts',
      components: {
        ThemeProvider: './src/components/ThemeProvider.astro',
        ThemeSelect: './src/components/ThemeSelect.astro',
        Hero: './src/components/HomeHero.astro',
        SiteTitle: './src/components/SiteTitle.astro',
        Search: './src/components/HeaderTools.astro',
        MarkdownContent: './src/components/MarkdownContent.astro',
        PageTitle: './src/components/PageTitle.astro',
        Footer: './src/components/Footer.astro',
        Sidebar: './src/components/Sidebar.astro',
      },
    }),
  ],
});
