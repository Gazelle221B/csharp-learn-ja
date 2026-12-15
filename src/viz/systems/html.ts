const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

/** 図に出す文字を、HTML の記号として読まれない形にする。 */
export const esc = (value: string | number) => String(value).replace(/[&<>"]/g, (c) => entities[c]!);
