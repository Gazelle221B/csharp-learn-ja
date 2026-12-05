import type { ConceptDiagram } from '../reference/concept-diagram';

export const slidingDiagrams = {
  clamp: {
    summary: '斜めの入力 (1, 1) は長さ 1 に縮めてから Max Speed を掛けるので速さ 10 に収まり、半分倒したスティックの (0.5, 0) はそのまま速さ 5 になります。',
    rows: [
      [
        { id: 'diagonal', label: '右と上を同時に押す', detail: '入力 (1, 1)\n長さ 約 1.41' },
        { id: 'half', label: 'スティックを右へ半分', detail: '入力 (0.5, 0)\n長さ 0.5' },
      ],
      [
        { id: 'shrink', label: '長さが 1 を超えた', detail: 'ClampMagnitude で縮める\n約 (0.71, 0.71)' },
        { id: 'keep', label: '長さが 1 以下', detail: 'ClampMagnitude は変えない\n(0.5, 0)' },
      ],
      [
        { id: 'fast', label: '目標の速度 (Max Speed 10)', detail: '約 (7.1, 0, 7.1)\n斜めでも毎秒 10', tone: 'success' },
        { id: 'slow', label: '目標の速度 (Max Speed 10)', detail: '(5, 0, 0)\nゆっくり毎秒 5', tone: 'success' },
      ],
    ],
    edges: [['diagonal', 'shrink'], ['half', 'keep'], ['shrink', 'fast'], ['keep', 'slow']],
  },
  bounce: {
    summary: 'MoveTowards の後の速度が 6 のとき、移動後の X が 4.7 で xMax の 4.5 を超えると、位置を 4.5 に戻し、X の速度だけを逆向きにして bounciness 0.5 倍の −3 にします。',
    rows: [
      [{ id: 'before', label: 'MoveTowards で速度を変えた後', detail: 'x = 4.4、velocity.x = 6\nTime.deltaTime = 0.05' }],
      [{ id: 'moved', label: '移動後の位置を変数に入れる', detail: '4.4 + 6 × 0.05 = 4.7' }],
      [{ id: 'check', label: 'xMax を超えた？', detail: '4.7 > 4.5' }],
      [
        { id: 'position', label: '位置を端に戻す', detail: 'position.x = 4.5' },
        { id: 'velocity', label: 'X の速度を逆向きに', detail: '−6 × 0.5 = −3', tone: 'value' },
        { id: 'z', label: 'X の判定は Z に触れない', detail: 'Z は Z の端の判定だけで\n変わる' },
      ],
      [{ id: 'apply', label: 'localPosition に書き戻す', detail: '球は床の内側に残る', tone: 'success' }],
    ],
    edges: [['before', 'moved'], ['moved', 'check'], ['check', 'position'], ['check', 'velocity'], ['check', 'z'], ['position', 'apply']],
  },
} satisfies Record<string, ConceptDiagram>;
