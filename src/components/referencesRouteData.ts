import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { courseWeeks } from '../lib/paths.mjs';
import { siteAsset } from '../lib/page-href';

export const referencesHeading = {
  depth: 2,
  slug: 'official-documentation',
  text: '公式ドキュメントと参考資料',
};

export const onRequest = defineRouteMiddleware(({ locals }) => {
  const route = locals.starlightRoute;
  const { entry } = route;
  const { hero } = entry.data;
  if (hero?.actions) {
    const actions = hero.actions.map((action) => action.link.startsWith('/') && !action.link.startsWith('//')
      ? { ...action, link: siteAsset(action.link.slice(1)) }
      : action);
    route.entry = { ...entry, data: { ...entry.data, hero: { ...hero, actions } } };
  }

  const course = route.sidebar.find((entry) => entry.type === 'group' && entry.label === 'C# 入門コース');
  if (course?.type === 'group') {
    for (const group of course.entries) {
      if (group.type !== 'group') continue;
      const week = /^week(\d+)$/.exec(group.label);
      if (!week || !courseWeeks[Number(week[1])]) continue;
      group.label = `第 ${Number(week[1])} 週 ${courseWeeks[Number(week[1])]}`;
      const lecturePath = `/course/week${Number(week[1])}/`;
      group.entries.sort((a, b) =>
        Number(b.type === 'link' && b.href.endsWith(lecturePath))
        - Number(a.type === 'link' && a.href.endsWith(lecturePath))
      );
    }
    const order = (entry: typeof course.entries[number]) => {
      if (entry.type === 'link') return entry.href.endsWith('/course/') ? -1 : 11;
      const week = /^第 (\d+) 週 /.exec(entry.label);
      return week ? Number(week[1]) : 10;
    };
    course.entries.sort((a, b) => order(a) - order(b));
  }
  if (!route.entry.data.references?.length) return;

  route.headings = [...route.headings, { ...referencesHeading }];
  if (route.toc) {
    route.toc.items = [...route.toc.items, { ...referencesHeading, children: [] }];
  }
});
