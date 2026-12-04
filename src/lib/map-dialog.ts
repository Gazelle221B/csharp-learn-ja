import { pageHref } from './page-href';
import { loadProgressColumns } from './progress-client';
import { connectMap } from './map-view';

const page = document.querySelector<HTMLElement>('[data-map-launcher]');
const button = page?.querySelector<HTMLButtonElement>('[data-map-open]');
const dialog = page?.querySelector<HTMLDialogElement>('[data-map-dialog]');
const body = dialog?.querySelector<HTMLElement>('[data-map-body]');
const message = body?.querySelector<HTMLElement>('[data-map-message]');

if (page && button && dialog && body && message) {
  let loading: Promise<HTMLElement | undefined> | undefined;

  const loadMap = async () => {
    message.textContent = '地図を読み込み中…';
    try {
      const [response, columns] = await Promise.all([
        fetch(pageHref('map-content')),
        loadProgressColumns(),
      ]);
      if (!response.ok) throw new Error();
      const fragment = new DOMParser().parseFromString(await response.text(), 'text/html');
      const map = fragment.querySelector<HTMLElement>('[data-knowledge-map]');
      if (!map) throw new Error();
      const current = page.dataset.pageProgress;
      if (current) map.dataset.currentPage = current;
      connectMap(map, columns);
      body.append(map);
      message.replaceChildren();
      return map;
    } catch {
      const link = document.createElement('a');
      link.href = pageHref('map');
      link.className = 'map-link';
      link.textContent = '知識マップのページを開く';
      message.replaceChildren('地図を読み込めませんでした。', link);
      return undefined;
    }
  };

  button.addEventListener('click', async () => {
    dialog.showModal();
    const map = await (loading ??= loadMap());
    if (!map) loading = undefined;
    if (!dialog.open || !map) return;
    const region = map.querySelector('[data-map-region][data-current]');
    body.scrollTop = region && region !== map.querySelector('[data-map-region]')
      ? body.scrollTop + region.getBoundingClientRect().top - body.getBoundingClientRect().top - 12
      : 0;
  });
  dialog.addEventListener('close', () => button.focus({ preventScroll: true }));
}
