// 第11回(サブクラス・サンドボックス)の図と、ページの C# の例(code/game-patterns/11-subclass-sandbox)で同じ計算をします。
// tools/game-patterns-model-8to12.test.mjs が、ここから作った文字を .out と比べます。

/** 舞台は位置 0〜6 の 7 マス。人形は位置 1 で右(>)を向いて始まります。 */
export const stageSize = 7;

export interface Stage { position: number; facing: '>' | '<'; light: string; applause: number; lightLog: string[] }

export function newStage(): Stage {
  return { position: 1, facing: '>', light: '白', applause: 0, lightLog: [] };
}

export function drawStage(stage: Stage) {
  let line = '';
  for (let x = 0; x < stageSize; x++) line += x === stage.position && stage.position >= 0 && stage.position < stageSize ? stage.facing : '.';
  return `${line}  照明 ${stage.light}  拍手 ${stage.applause}`;
}

/** 芸の中で使う道具の呼び出し。 */
export type Tool = { tool: 'step'; count: number } | { tool: 'turn' } | { tool: 'light'; color: string };

export interface Trick { name: string; tools: Tool[] }

export const walkThree: Trick = { name: '3 歩進む', tools: [{ tool: 'step', count: 3 }] };
export const spin: Trick = { name: '回る', tools: [{ tool: 'turn' }] };
export const spotlight: Trick = { name: '赤い光', tools: [{ tool: 'light', color: '赤' }] };
export const dance: Trick = { name: '踊る', tools: [{ tool: 'step', count: 1 }, { tool: 'turn' }, { tool: 'step', count: 1 }, { tool: 'light', color: '青' }] };
export const roundTrip: Trick = { name: '往復', tools: [{ tool: 'step', count: 2 }, { tool: 'turn' }, { tool: 'step', count: 2 }, { tool: 'turn' }] };
export const purple: Trick = { name: '紫の光', tools: [{ tool: 'light', color: '紫' }] };

export const sandboxProgram = [walkThree, walkThree, spin, spotlight, dance];
export const directProgram = [walkThree, walkThree, spin, spotlight];

/** 舞台の端でどうするか。stop は sandbox.cs(止まる)、bounce は rule.cs(向きを変えて続ける)、none は direct.cs(はみ出す)。 */
export type EdgeRule = 'stop' | 'bounce' | 'none';

export const allowedColors = ['白', '赤', '青', '黄'];

export interface ToolStep { tool: Tool; stage: Stage; refused?: string }
export interface TrickStep { trick: Trick; tools: ToolStep[]; stage: Stage; refused: string[] }

function copy(stage: Stage): Stage {
  return { ...stage, lightLog: [...stage.lightLog] };
}

/**
 * 芸を順に演じます。基底クラスの Run と同じく、道具を呼び終えた後に拍手を 1 つ足します。
 * direct.cs は芸が舞台を直接さわるので、端の判定がなく、回るの拍手も忘れています(forgetApplause)。
 */
export function perform(program: Trick[], options: { edge?: EdgeRule; forgetApplause?: string[]; onlyAllowed?: boolean } = {}): TrickStep[] {
  const { edge = 'stop', forgetApplause = [], onlyAllowed = false } = options;
  const stage = newStage();
  return program.map((trick) => {
    const tools: ToolStep[] = [];
    const refused: string[] = [];
    for (const tool of trick.tools) {
      let note: string | undefined;
      if (tool.tool === 'step') {
        for (let i = 0; i < tool.count; i++) {
          const next = stage.position + (stage.facing === '>' ? 1 : -1);
          if (edge !== 'none' && (next < 0 || next > stageSize - 1)) {
            if (edge === 'stop') break;
            stage.facing = stage.facing === '>' ? '<' : '>';
            stage.position += stage.facing === '>' ? 1 : -1;
            continue;
          }
          stage.position = next;
        }
      } else if (tool.tool === 'turn') {
        stage.facing = stage.facing === '>' ? '<' : '>';
      } else if (onlyAllowed && !allowedColors.includes(tool.color)) {
        note = tool.color;
        refused.push(tool.color);
      } else {
        stage.light = tool.color;
      }
      tools.push({ tool, stage: copy(stage), refused: note });
    }
    if (!forgetApplause.includes(trick.name)) stage.applause++;
    return { trick, tools, stage: copy(stage), refused };
  });
}

export function toolLabel(tool: Tool) {
  return tool.tool === 'step' ? `Step(${tool.count})` : tool.tool === 'turn' ? 'Turn()' : `Light("${tool.color}")`;
}

// ---- helpers.cs -----------------------------------------------------------------------------------------

/** helpers.cs: 照明係 Lighting の Color・Off・Blink を使う。 */
export function helpersTrace() {
  const stage = newStage();
  const color = (value: string) => {
    stage.light = value;
    stage.lightLog.push(value);
  };
  const lines: { name: string; stage: Stage }[] = [];
  color('赤');
  stage.applause++;
  lines.push({ name: '赤い光', stage: copy(stage) });
  for (let i = 0; i < 2; i++) {
    color('黄');
    color('消');
  }
  stage.position = Math.min(stageSize - 1, stage.position + 1);
  stage.applause++;
  lines.push({ name: 'ホタル', stage: copy(stage) });
  return lines;
}
