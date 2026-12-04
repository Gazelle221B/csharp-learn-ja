import type { ProgressColumns } from './reading-order.mjs';
import { siteAsset } from './page-href';

let columns: Promise<ProgressColumns> | undefined;

export function loadProgressColumns() {
  return columns ??= fetch(siteAsset('progress-pages.json')).then((response) => {
    if (!response.ok) throw new Error('学習ページの一覧を読み込めませんでした。');
    return response.json() as Promise<ProgressColumns>;
  }).catch((error) => {
    columns = undefined;
    throw error;
  });
}
