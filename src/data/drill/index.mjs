import { basics } from './basics.mjs';
import { flow } from './flow.mjs';
import { sequence } from './sequence.mjs';
import { objects } from './objects.mjs';
import { sheetSize, variantCount } from '../../lib/drill-model.mjs';

/** @typedef {{code:string, answer:string, out?:string, choices?:string[], why:string, hint:string}} DrillQuestion */
/** @typedef {{id:number, title:string, page:string, intro:string, make:(n:number)=>DrillQuestion}} DrillStage */

/** @type {DrillStage[]} */
export const stages = [...basics, ...flow, ...sequence, ...objects];
export const chapters = [
  '表示と計算', '変数', '文字列', '値の比較', '条件分岐',
  '繰り返し', '配列', '処理のまとめ方', 'リストと辞書', 'クラス',
].map((title, index) => ({
  title,
  stages: stages.slice(index * 5, (index + 1) * 5),
}));

export const placementIndex = sheetSize * variantCount + 1;
/** One task near the end of each chapter; stop as soon as the learner wants help. */
export const placementStages = chapters.map((group) => group.stages[4]);

/** @param {DrillQuestion} q */
export function promptFor(q) {
  return q.out === undefined ? '何が表示されますか？' : `「${q.out}」と表示するには、□ に何を入れますか？`;
}

/** @param {DrillQuestion} q */
export function solutionFor(q) {
  return q.code.replace('□', () => q.answer);
}

/** @param {DrillQuestion} q */
export function optionsFor(q) {
  const list = q.choices?.slice() ?? [];
  // Keep positions stable on retry and resume without always placing the answer first.
  let seed = 17;
  for (const ch of q.code) seed = (Math.imul(seed, 31) + ch.charCodeAt(0)) >>> 0;
  for (let i = list.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor(seed * (i + 1) / 4294967296);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
