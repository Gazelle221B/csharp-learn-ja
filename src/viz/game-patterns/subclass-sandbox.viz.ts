// ゲームプログラミングのパターン 第11回(サブクラス・サンドボックス)の図です。
// 数はすべて subclass-sandbox-model.ts で、ページの C# の例(code/game-patterns/11-subclass-sandbox)と同じ手順で求めます。
//   stage    direct.cs(mode: direct)、sandbox.cs(省略)、rule.cs(mode: rule)、演習の ex1.cs(mode: roundtrip)・ex2.cs(mode: colors)の、芸を 1 つずつ演じた舞台
//   helpers  helpers.cs の、照明の道具を照明係に分けた様子
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, badge, box, cells, chips, el, kindOf, list, root, row } from './gp-lib';
import {
  allowedColors, directProgram, drawStage, helpersTrace, newStage, perform, purple, roundTrip, sandboxProgram, spotlight, stageSize, toolLabel, walkThree,
  type Stage, type TrickStep,
} from './subclass-sandbox-model';

const kinds = ['stage', 'helpers'] as const;
type Kind = (typeof kinds)[number];
type StageMode = 'direct' | 'sandbox' | 'rule' | 'roundtrip' | 'colors';

function stageCells(stage: Stage, label: string) {
  return cells(stageSize, (i) => ({ text: i === stage.position ? stage.facing : '', on: i === stage.position }), label);
}

const program = (mode: StageMode) =>
  mode === 'direct' ? directProgram : mode === 'roundtrip' ? [walkThree, roundTrip] : mode === 'colors' ? [spotlight, purple] : sandboxProgram;
const trace = (mode: StageMode): TrickStep[] =>
  perform(program(mode), mode === 'direct' ? { edge: 'none', forgetApplause: ['回る'] }
    : { edge: mode === 'rule' ? 'bounce' : 'stop', onlyAllowed: mode === 'colors' });

// ---- stage -------------------------------------------------------------------------------------------

function stageNotes(mode: StageMode) {
  const steps = trace(mode);
  const intro = mode === 'direct'
    ? '芸のクラスが、舞台(Stage)の位置・向き・照明・拍手を直接さわります。決まりは「舞台からはみ出さない」と「芸を 1 つ終えるたびに拍手が 1 増える」です。'
    : mode === 'rule'
      ? '舞台の決まりを「端では向きを変えて、残りの歩数を戻る」に変えました。書き換えたのは基底クラスの道具 Step だけで、芸のクラスは 1 行も変えていません。'
      : mode === 'roundtrip'
        ? '演習 1 の答えです。新しい芸「往復」を、道具 Step と Turn だけで書きました。3 歩進む の後に演じます。'
      : mode === 'colors'
        ? `演習 2 の答えです。道具 Light は、${allowedColors.join('・')} の 4 色だけを受け付けます。芸のクラスは変えていません。`
      : '基底クラス Trick に、道具 Step・Turn・Light を protected で用意しました。芸のクラスは Perform の中で道具だけを使います。拍手は、基底クラスの Run が芸の後に 1 回だけ足します。';
  return [intro, ...steps.map(({ trick, tools, stage }, i) => {
    const before = i === 0 ? newStage() : steps[i - 1]!.stage;
    const used = tools.map(({ tool }) => toolLabel(tool)).join('・');
    let note = `${trick.name}: ${mode === 'direct' ? '舞台を直接書き換えました' : `${used} を呼びました`}。${drawStage(stage)}。`;
    if (stage.position >= stageSize) note += `人形は位置 ${stage.position} にいて、舞台の外にはみ出しました。`;
    else if (mode !== 'direct' && trick.tools.some((tool) => tool.tool === 'step') && before.position + (before.facing === '>' ? 3 : -3) !== stage.position && trick.name === '3 歩進む') {
      note += mode === 'rule' ? '端で向きを変えて戻りました。' : '舞台の端で止まりました。';
    }
    if (stage.applause === before.applause) note += '拍手を足し忘れたので、拍手が増えていません。';
    if (refusedColors(steps[i]!).length) note += `使えない色: ${refusedColors(steps[i]!).join('・')}。照明は変わりません。`;
    if (mode === 'roundtrip' && trick.name === '往復') note += '元の位置と向きに戻りました。';
    return note;
  })];
}

function refusedColors(step: TrickStep) {
  return step.refused;
}

function renderStage(stage: HTMLElement, index: number, mode: StageMode) {
  const view = root(stage);
  const steps = trace(mode);
  const step = index > 0 ? steps[index - 1] : undefined;
  const now = step?.stage ?? newStage();
  view.append(stageCells(now, '舞台'));
  const outside = now.position >= stageSize;
  const trick = box(step ? `芸「${step.trick.name}」` : '芸のクラス', { active: !!step, tone: outside ? 'warning' : undefined, sub: mode === 'direct' ? '舞台を直接さわる' : 'Perform の中で道具を呼ぶ' });
  trick.append(step
    ? list(mode === 'direct' ? [{ text: '位置・向き・照明・拍手を自分で書き換える', tone: outside ? 'warning' as const : undefined }]
      : step.tools.map(({ tool }) => ({ text: toolLabel(tool), active: true })), '呼んだ道具')
    : el('div', 'gpv-sub', '(まだ演じていない)'));
  const base = box(mode === 'direct' ? '決まりを守る所' : '基底クラス Trick', { tone: mode === 'direct' ? 'muted' : 'value', sub: mode === 'direct' ? '芸のクラスごとにばらばら' : 'Run: Perform() → 拍手 +1' });
  base.append(list(mode === 'direct'
    ? [{ text: 'はみ出さない: 各芸が自分で守る' }, { text: '拍手 +1: 各芸が自分で書く' }]
    : [{ text: `Step: 端で${mode === 'rule' ? '向きを変える' : '止まる'}` }, { text: 'Turn: 向きを変える' },
      { text: mode === 'colors' ? `Light: ${allowedColors.join('・')}だけ` : 'Light: 照明を変える' }], '決まり'));
  view.append(row(trick, base));
  view.append(chips(badge(`照明 ${now.light}`, 'value'), badge(`拍手 ${now.applause}`, 'accent'), ...(outside ? [badge(`位置 ${now.position}(舞台の外)`, 'warning')] : []),
    ...(step && step.refused.length ? [badge(`使えない色: ${step.refused.join('・')}`, 'warning')] : []),
    ...steps.map((_, i) => badge(`${i + 1}`, i === index - 1 ? 'accent' : 'neutral'))));
}

// ---- helpers -----------------------------------------------------------------------------------------

function helpersNotes() {
  const [red, firefly] = helpersTrace();
  return [
    '照明の道具が増えて、基底クラスが大きくなってきました。照明の道具 Color・Off・Blink は照明係のクラス Lighting に分け、基底クラスは、その係を Lights で渡すだけにします。',
    `赤い光: Lights.Color("赤") を呼びました。${drawStage(red!.stage)}。`,
    'ホタル: Lights.Blink("黄", 2) を呼びました。照明係は、黄で点けて消す、を 2 回くり返しました。',
    `ホタル: 基底クラスの道具 Step(1) で 1 マス進み、芸が終わったので拍手が足されました。${drawStage(firefly!.stage)}。照明の動き: ${firefly!.stage.lightLog.join('→')}。`,
  ];
}

function renderHelpers(stage: HTMLElement, index: number) {
  const view = root(stage);
  const [red, firefly] = helpersTrace();
  const now = index >= 3 ? firefly!.stage : index >= 1 ? red!.stage : newStage();
  const log = index >= 2 ? firefly!.stage.lightLog : index >= 1 ? red!.stage.lightLog : [];
  const light = index === 2 ? '消' : now.light;
  view.append(stageCells(now, '舞台'));
  const base = box('基底クラス Trick', { active: index === 3, sub: 'Step・Turn と、照明係 Lights' });
  base.append(list([{ text: 'Step(count)', active: index === 3 }, { text: 'Turn()' }, { text: 'Lights(照明係を渡す)', active: index === 1 || index === 2 }], '基底クラスの道具'));
  const lighting = box('照明係 Lighting', { active: index === 1 || index === 2, tone: 'value', sub: '照明の道具はここに集める' });
  lighting.append(list([{ text: 'Color(color)', active: index === 1 }, { text: 'Off()' }, { text: 'Blink(color, times)', active: index === 2 }], '照明係の道具'));
  view.append(row(base, lighting));
  view.append(arrow(log.length ? `照明の動き: ${log.join('→')}` : '↓'));
  view.append(chips(badge(`照明 ${light}`, 'value'), badge(`拍手 ${index >= 3 ? firefly!.stage.applause : index >= 1 ? red!.stage.applause : 0}`, 'accent'), badge(`${index + 1} / 4`, 'neutral')));
}

// ---- module ------------------------------------------------------------------------------------------

const titles: Record<Kind, string> = {
  stage: '芸を 1 つずつ演じる',
  helpers: '照明の道具を係に分ける',
};

export default {
  title: 'サブクラス・サンドボックスの図',
  summary: 'からくり人形の芸のクラスが舞台を直接さわる場合と、基底クラスの道具だけを使う場合、道具の決まりを変えた場合、道具を別の係に分けた場合を、ページの C# の例と同じ舞台で 1 段ずつ確かめます。',
  mount(host, ctx, props = {}) {
    const kind = kindOf(kinds, props.kind, 'stage');
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    switch (kind) {
      case 'stage': {
        const mode: StageMode = props.mode === 'direct' || props.mode === 'rule' || props.mode === 'roundtrip' || props.mode === 'colors' ? props.mode : 'sandbox';
        notes = () => stageNotes(mode);
        render = (stage, step) => renderStage(stage, step, mode);
        break;
      }
      case 'helpers':
        notes = helpersNotes;
        render = renderHelpers;
        break;
    }
    const summary = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    const title = typeof props.title === 'string' ? props.title : titles[kind];
    return mountPlayer(host, ctx, { title, summary, steps: notes, render });
  },
} satisfies VizModule;
