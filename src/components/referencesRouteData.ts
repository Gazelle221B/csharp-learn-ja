import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

export const referencesHeading = {
  depth: 2,
  slug: 'official-documentation',
  text: '公式ドキュメント',
};

export const onRequest = defineRouteMiddleware(({ locals }) => {
  const route = locals.starlightRoute;
  if (!route.entry.data.references?.length) return;

  route.headings = [...route.headings, { ...referencesHeading }];
  if (route.toc) {
    route.toc.items = [...route.toc.items, { ...referencesHeading, children: [] }];
  }
});
