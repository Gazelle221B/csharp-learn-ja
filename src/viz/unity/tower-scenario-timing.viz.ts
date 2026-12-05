import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const waveTimes = [0, 0.5, 1, 1.2, 1.5];
const waveNotes = [
  '第一波は小を2体、0.5秒間隔で出します。最初の小は時刻0で出ます。',
  '0.5秒で二体目の小が出ます。最後の一体を出した後も、0.5秒待ちます。',
  '時刻1秒で第一波が終わります。第二波の大は、波を始めた瞬間に出ます。',
  '1.2秒分の更新では、第一波に1秒、第二波に0.2秒を使います。大の後の待ち時間はあと0.3秒です。',
  'さらに0.3秒進めると第二波の待ち時間も終わります。敵が歩いていれば、勝利はまだ待ちます。',
];

function renderWaves(stage: HTMLElement, step: number, width: number) {
  const time = waveTimes[step]!;
  const svg = canvas(stage, width, 490, waveNotes[step]!);
  const left = 30;
  const axisWidth = width - left * 2;
  const x = (value: number) => left + value / 1.5 * axisWidth;
  label(svg, width / 2, 24, `開始から ${time} 秒`, { align: 'middle', bold: true });
  box(svg, left, 55, axisWidth * 2 / 3, 43, ['第一波'], 'value');
  box(svg, x(1), 55, axisWidth / 3, 43, ['第二波'], 'warning');
  arrow(svg, left, 150, width - left, 150);
  [0, 0.5, 1, 1.5].forEach((tick) => {
    label(svg, x(tick), 177, `${tick}秒`, { align: 'middle', size: 12 });
  });
  arrow(svg, x(time), 110, x(time), 146, 'accent');
  const events = [
    { at: 0, name: '小1', tone: 'value' as const },
    { at: 0.5, name: '小2', tone: 'value' as const },
    { at: 1, name: '大1', tone: 'warning' as const },
  ];
  events.forEach(({ at, name, tone }) => {
    box(svg, x(at) - 22, 208, 44, 44, [name], time >= at ? tone : 'neutral');
    arrow(svg, x(at), 187, x(at), 202, time >= at ? tone : 'neutral');
  });
  const usedFirst = Math.min(time, 1);
  const usedSecond = Math.max(0, time - 1);
  label(svg, width / 2, 286, '更新で使った時間', { align: 'middle', bold: true });
  box(svg, 16, 309, width - 32, 55, [`第一波 ${usedFirst.toFixed(1)}秒`, `第二波 ${usedSecond.toFixed(1)}秒`], 'accent');
  box(svg, 16, 389, width - 32, 70,
    step < 2 ? ['第一波の次まで', `あと ${(1 - time).toFixed(1)} 秒`]
      : step < 4 ? ['第二波の終わりまで', `あと ${(1.5 - time).toFixed(1)} 秒`]
        : ['全波の出現が終了', '盤面の敵がいなくなるのを待つ'], 'reference');
}

export default {
  title: '敵の波の時間と勝敗',
  summary: '小二体と大一体を出す時間を追い、最後の敵の処理とプレイヤーの体力から勝敗を決めます。',
  mount(el, ctx, props = {}) {
    const outcome = props.kind === 'outcome';
    let defeated = false;
    const outcomeNotes = () => [
      '最初の体力は1です。すべての波を出し終えて、最後の敵が一体歩いています。',
      defeated ? '敵が目的地へ抜けました。プレイヤーの体力を1から0へ減らします。'
        : '塔が最後の敵を倒し、敵の更新で一覧から取り除きました。盤面の敵は0体、体力は1です。',
      defeated ? '次の更新の先頭で体力0を調べ、敗北を記録します。'
        : '次の更新で全波終了と敵0体を確かめ、勝利を記録します。',
      '敵・砲弾・爆発と盤面を片づけます。体力1で次の試合を始め、最初の敵が一体出ます。',
    ];
    return mountPlayer(el, ctx, {
      title: outcome ? '最後の一体から勝敗を決める' : '二つの波へ1.2秒を配る',
      summary: outcome ? outcomeNotes().join(' ') : waveNotes.join(' '),
      steps: () => outcome ? outcomeNotes() : waveNotes,
      setup: outcome ? (controls, reset) => {
        const field = document.createElement('label');
        field.textContent = '最後の敵を ';
        const select = document.createElement('select');
        for (const [value, text] of [['kill', '塔で倒す'], ['escape', '目的地へ通す']]) {
          const option = document.createElement('option');
          option.value = value!;
          option.textContent = text!;
          select.append(option);
        }
        select.addEventListener('change', () => { defeated = select.value === 'escape'; reset(); });
        field.append(select);
        controls.append(field);
      } : undefined,
      render(stage, step, width) {
        if (!outcome) { renderWaves(stage, step, width); return; }
        const notes = outcomeNotes();
        const svg = canvas(stage, width, 430, notes[step]!);
        const health = step > 0 && step < 3 && defeated ? 0 : 1;
        const enemyCount = step === 0 || step === 3 ? 1 : 0;
        box(svg, 16, 24, width - 32, 68, [step === 3 ? '次の試合' : '全波の出現は終了', `敵 ${enemyCount}体 ／ 体力 ${health}`], 'accent');
        arrow(svg, width / 2, 102, width / 2, 137);
        box(svg, 16, 150, width - 32, 65,
          step === 0 ? ['盤面に敵が残る', '勝利を待つ']
            : step === 3 ? ['盤面を初期配置へ', '最初の波へ戻る']
              : defeated ? ['体力 0', '敗北の条件を満たす'] : ['敵 0体・全波終了', '勝利の条件を満たす'],
          step > 0 && step < 3 ? defeated ? 'warning' : 'success' : 'reference');
        arrow(svg, width / 2, 228, width / 2, 265);
        box(svg, 16, 279, width - 32, 80,
          step < 2 ? ['次の更新で判定する', '先に体力、次に波と敵の数']
            : step === 2 ? [defeated ? 'Defeat!' : 'Victory!', '結果をConsoleへ記録する']
              : ['前の試合の弾も片づける', '初期体力と出現の記録を戻す'], 'neutral');
        label(svg, width / 2, 397, `段階 ${step + 1} / 4`, { align: 'middle' });
      },
    });
  },
} satisfies VizModule;
