import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { courseWeeks } from '../lib/paths.mjs';
import { siteAsset } from '../lib/page-href';
import { errorGuideList } from '../lib/error-guide.mjs';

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
  // エラーの読み方の一覧: 部品が作る番号ごとの見出しを目次に入れる(例外は狭い目次に収まる短い名前)。番号から飛べるように、また
  // 目次の「今いる所」の印が、目次に無い見出しの所で止まらないように
  if (entry.id === 'reference/errors' && route.toc) {
    const groups = errorGuideList();
    const kinds = { 'コンパイルエラー': 'compile', '実行時の例外': 'runtime' } as const;
    let attached = 0;
    route.toc.items = route.toc.items.map((item) => {
      const kind = Object.hasOwn(kinds, item.text) ? kinds[item.text as keyof typeof kinds] : undefined;
      if (!kind) return item;
      attached++;
      return { ...item, children: groups[kind].map(({ id, anchor }) => ({ depth: 3, slug: anchor, text: id.slice(id.lastIndexOf('.') + 1), children: [] })) };
    });
    if (attached !== 2) throw new Error('エラーの一覧: 目次に「コンパイルエラー」と「実行時の例外」の見出しが要ります。');
  }
  if (!route.entry.data.references?.length) return;

  route.headings = [...route.headings, { ...referencesHeading }];
  if (route.toc) {
    route.toc.items = [...route.toc.items, { ...referencesHeading, children: [] }];
  }
});
