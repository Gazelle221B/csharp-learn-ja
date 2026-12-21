const files = import.meta.glob<string>(['/code/**/*.{cs,out,in}', '/code/**/tests.json', '/code/**/*.variants.json'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

export function readCode(path: string): string;
export function readCode(path: string, options: { optional: true }): string | undefined;
export function readCode(path: string, options?: { optional: true }) {
  const content = files[`/code/${path}`];
  if (content === undefined && !options?.optional) {
    throw new Error(`コードファイル「code/${path}」が見つかりません。MDX の参照先を確認してください。`);
  }
  return content;
}

export function companionFile(path: string, extension: 'in' | 'out' | 'variants.json') {
  return path.replace(/\.cs$/, `.${extension}`);
}
