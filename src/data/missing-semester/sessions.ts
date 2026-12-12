// Missing Semester のページと図が、実際に実行して記録した出力を読むための入口です。
// 出力は tools/verify-missing-semester.mjs が Git Bash で実行し直して照合します。
import data from './sessions.json';

export interface ShellStep {
  /** コマンドを打つ前にいた場所(~ はホームフォルダ)。 */
  dir: string;
  cmd: string;
  /** 画面に出た文字(普通の出力とエラー用の出力を、出た順に合わせたもの)。 */
  out: string;
  /** 終了コード。 */
  status: number;
  /** 時間のように、動かすたびに変わる数を含む手順(照合では、その数を除いた形を確かめます)。 */
  varies?: boolean;
}

interface Session { setup?: string[]; git?: boolean; nuget?: boolean; steps: (Omit<ShellStep, 'varies'> & { tty?: boolean; vary?: string[] })[] }

const sessions = data.sessions as Record<string, Session>;

/** 記録した例の手順を返します。indexes を渡すと、その番号の手順だけを順に返します。 */
export function steps(id: string, indexes?: number[]): ShellStep[] {
  const session = sessions[id];
  if (!session) throw new Error(`Missing Semester の例が見つかりません: ${id}`);
  const picked = indexes ? indexes.map((index) => session.steps[index]) : session.steps;
  return picked.map((step, position) => {
    if (!step) throw new Error(`${id} に ${indexes?.[position]} 番の手順がありません`);
    return { dir: step.dir, cmd: step.cmd, out: step.out, status: step.status, ...(step.vary?.length ? { varies: true } : {}) };
  });
}
