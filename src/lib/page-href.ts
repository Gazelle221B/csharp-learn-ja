const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export function pageHref(id: string) {
  return `${base}/${id ? `${id}/` : ''}`;
}

export function siteAsset(file: string) {
  return `${base}/${file}`;
}
