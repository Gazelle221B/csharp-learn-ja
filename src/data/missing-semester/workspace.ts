// Missing Semester の例のフォルダ(workspace)のファイルを、場所の名前で読みます。
// 表示(WorkspaceFile)と図(Viz の props)が同じ中身を使うので、照合で動かすファイルと常に同じです。
// glob は . で始まる名前を拾わないので、.bashrc と .editorconfig は名前を書いて読み込みます。
import bashrc from './workspace/.bashrc?raw';
import tidyEditorconfig from './workspace/devenv/tidy/.editorconfig?raw';

const files: Record<string, string> = {
  ...import.meta.glob<string>(['./workspace/**/*', '!**/ssh.log'], { query: '?raw', import: 'default', eager: true }),
  './workspace/.bashrc': bashrc,
  './workspace/devenv/tidy/.editorconfig': tidyEditorconfig,
};

/** workspace からの場所(例: debug/average.cs)で中身を返します。改行は \n にそろえます。 */
export function workspaceFile(file: string): string {
  const source = files[`./workspace/${file}`];
  if (source === undefined) throw new Error(`Missing Semester の例のファイルが見つかりません: ${file}`);
  return source.replace(/\r\n/g, '\n');
}
