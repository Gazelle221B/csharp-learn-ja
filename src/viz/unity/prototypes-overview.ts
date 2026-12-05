import type { ConceptDiagram } from '../reference/concept-diagram';

export const moveCycle = {
  title: '板の操作を画面へ返す',
  summary: '入力を読み、板と球の位置を調べ、得点または球の向きを決めてから表示します。',
  rows: [
    [{ id: 'input', label: '入力', detail: '右を押す' }],
    [{ id: 'move', label: '位置を更新', detail: '板が右へ動く' }],
    [{ id: 'judge', label: '位置を比べる', detail: '板に球が届いたか' }],
    [
      { id: 'hit', label: '届いた', detail: '球が跳ね返る' },
      { id: 'miss', label: '届かなかった', detail: '相手に1点入る' },
    ],
  ],
  edges: [['input', 'move'], ['move', 'judge'], ['judge', 'hit'], ['judge', 'miss']],
  steps: [
    { active: ['input'], note: '右の入力を受け取ります。' },
    { active: ['move'], note: '入力に合わせて板を動かし、その位置を使います。' },
    { active: ['judge'], note: '端の線を通った球の位置を、板の横幅と比べます。' },
    { active: ['hit', 'miss'], note: '届けば打ち返し、届かなければ相手の得点を1増やします。' },
  ],
};

export const playCycle: ConceptDiagram = {
  summary: 'Runner 2 の開始待ちから落下までを追います。下まで落ちると、また開始を待ちます。',
  rows: [
    [{ id: 'wait', label: '開始を待つ', detail: 'ジャンプのボタンを押す', tone: 'neutral' }],
    [{ id: 'run', label: '屋上を走る', detail: '同じボタンで屋上から跳ぶ', tone: 'value' }],
    [{ id: 'fall', label: '屋上の間へ落ちる', detail: '画面の下まで落ちると終了', tone: 'warning' }],
    [{ id: 'reset', label: '次のスタートを待つ', detail: 'ボタンを押すと街と走者を戻す', tone: 'reference' }],
  ],
  edges: [['wait', 'run'], ['run', 'fall'], ['fall', 'reset']],
};
