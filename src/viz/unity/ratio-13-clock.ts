import type { ConceptDiagram } from '../reference/concept-diagram';

export const clockDiagrams = {
  face: {
    summary: '円柱の高さは Y の拡大率で 0.4 になり、X に 90 度回すとその厚さが Z 方向を向きます。',
    rows: [
      [{ id: 'cylinder', label: 'Face の元の円柱', detail: 'Y 方向の高さ 2' }],
      [{ id: 'scale', label: 'ローカルの Y を縮める', detail: 'Scale Y = 0.2' }],
      [{ id: 'thickness', label: '円盤の厚さ', detail: '2 × 0.2 = 0.4' }],
      [{ id: 'rotate', label: '円盤を横倒しにする', detail: 'Rotation X = 90°' }],
      [{ id: 'face', label: '正面のカメラから見える面', detail: '面は Z 方向を向く', tone: 'success' }],
    ],
    edges: [['cylinder', 'scale'], ['scale', 'thickness'], ['thickness', 'rotate'], ['rotate', 'face']],
  },
  pivot: {
    summary: '同じ時針でも、針自身の中心を回す場合とピボットを回す場合では、動かずに残る場所が違います。',
    rows: [
      [{ id: 'arm', label: 'Hours Arm の中心', detail: 'Y = 0.75' }],
      [{ id: 'self', label: '針そのものを回す' }, { id: 'parent', label: '親のピボットを回す' }],
      [{ id: 'own', label: '針の中心が回転の軸', detail: 'Y = 0.75' }, { id: 'clock', label: '時計の中心が回転の軸', detail: 'Y = 0' }],
      [{ id: 'fixed', label: '針の中心は動かない', tone: 'warning' }, { id: 'follows', label: '針の中心も軸を回る', tone: 'success' }],
    ],
    edges: [['arm', 'self'], ['arm', 'parent'], ['self', 'own'], ['parent', 'clock'], ['own', 'fixed'], ['clock', 'follows']],
  },
  awake: {
    summary: '最初の Awake で作った Z の −30 度の回転は、参照で選ばれた時針のピボットだけに届きます。',
    rows: [
      [{ id: 'start', label: 'シーンの読み込み', detail: 'Awake が 1 回動く' }],
      [{ id: 'angle', label: 'X・Y・Z の角度', detail: '(0f, 0f, -30f)', code: true }],
      [{ id: 'rotation', label: '角度から回転を作る', detail: 'Quaternion.Euler', code: true }],
      [{ id: 'target', label: '回転を代入する場所', detail: 'hoursPivot.localRotation', code: true }],
      [{ id: 'hours', label: '時針', detail: '1 時まで右回り', tone: 'success' }, { id: 'others', label: '分針・秒針', detail: '代入がなく位置はそのまま' }],
    ],
    edges: [['start', 'angle'], ['angle', 'rotation'], ['rotation', 'target'], ['target', 'hours']],
  },
  sample: {
    summary: '時刻は 1 回だけ読み取り、同じ time から時・分・秒を取り出して対応するピボットへ渡します。',
    rows: [
      [{ id: 'clock', label: '現在時刻を 1 回読む', detail: 'DateTime.Now', code: true }],
      [{ id: 'time', label: '3 本の針が読む同じ値', detail: 'time', code: true }],
      [{ id: 'hour', label: '時の値', detail: 'time.Hour', code: true }, { id: 'minute', label: '分の値', detail: 'time.Minute', code: true }, { id: 'second', label: '秒の値', detail: 'time.Second', code: true }],
      [{ id: 'hourDegrees', label: '時針の角度', detail: '× -30f' }, { id: 'minuteDegrees', label: '分針の角度', detail: '× -6f' }, { id: 'secondDegrees', label: '秒針の角度', detail: '× -6f' }],
      [{ id: 'hourPivot', label: '時針を回す', tone: 'success' }, { id: 'minutePivot', label: '分針を回す', tone: 'success' }, { id: 'secondPivot', label: '秒針を回す', tone: 'success' }],
    ],
    edges: [['clock', 'time'], ['time', 'hour'], ['time', 'minute'], ['time', 'second'], ['hour', 'hourDegrees'], ['minute', 'minuteDegrees'], ['second', 'secondDegrees'], ['hourDegrees', 'hourPivot'], ['minuteDegrees', 'minutePivot'], ['secondDegrees', 'secondPivot']],
  },
  frames: {
    summary: 'Awake は後のフレームで時刻を読み直しませんが、Update は毎フレーム読み直し、秒の整数部分が変わると針が進みます。',
    rows: [
      [{ id: 'first', label: '再生開始', detail: 'その時の時刻から針の角度を計算' }],
      [{ id: 'awake', label: 'Awake のまま' }, { id: 'update', label: 'Update に変える' }],
      [{ id: 'held', label: '後のフレーム', detail: '時刻を読み直さない' }, { id: 'read', label: '後のフレーム', detail: 'その時の時刻を読み直す' }],
      [{ id: 'stop', label: '針の角度は止まる' }, { id: 'whole', label: '10.5 秒のフレーム', detail: 'time.Second = 10', code: true }],
      [{ id: 'tick', label: '秒針は整数の位置', detail: '-6° × 10 = -60°', tone: 'success' }],
    ],
    edges: [['first', 'awake'], ['first', 'update'], ['awake', 'held'], ['update', 'read'], ['held', 'stop'], ['read', 'whole'], ['whole', 'tick']],
  },
  smooth: {
    summary: '午前 1 時 30 分を時の整数だけで計算すると時針は −30 度で、経過時間 1.5 を使うと −45 度になります。',
    rows: [
      [{ id: 'sample', label: '同じ時刻を読む', detail: '午前 1 時 30 分' }],
      [{ id: 'hour', label: '前のコード', detail: 'DateTime.Now', code: true }, { id: 'elapsed', label: '完成版', detail: 'DateTime.Now.TimeOfDay', code: true }],
      [{ id: 'whole', label: 'Hour', detail: '1 時' }, { id: 'part', label: 'TotalHours', detail: '1.5 時間' }],
      [{ id: 'one', label: 'Z の角度', detail: '-30° × 1 = -30°' }, { id: 'half', label: 'Z の角度', detail: '-30° × 1.5 = -45°' }],
      [{ id: 'fixed', label: '時針は 1 時を指す' }, { id: 'between', label: '時針は 1 時半を指す', tone: 'success' }],
    ],
    edges: [['sample', 'hour'], ['sample', 'elapsed'], ['hour', 'whole'], ['elapsed', 'part'], ['whole', 'one'], ['part', 'half'], ['one', 'fixed'], ['half', 'between']],
  },
} satisfies Record<string, ConceptDiagram>;
