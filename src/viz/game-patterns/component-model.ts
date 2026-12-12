// 第8回(コンポーネント)の図と、ページの C# の例(code/game-patterns/08-component)で同じ計算をします。
// tools/game-patterns-model-8to12.test.mjs が、ここから作った文字を .out と比べます。

/** 牧場は位置 0〜7 の 8 マスで、位置 0 と 7 が柵です。歩けるのは位置 1〜6 です。 */
export const fieldSize = 8;

export type Part =
  | { kind: 'key'; keys: string }
  | { kind: 'wander' }
  | { kind: 'walk' }
  | { kind: 'look'; mark: string }
  | { kind: 'chime'; every: number }
  | { kind: 'blink'; mark: string }
  | { kind: 'voice'; sound: string; when: string };

export interface ThingSpec { name: string; position: number; parts: Part[] }

export const partNames: Record<Part['kind'], string> = {
  key: 'KeyInput', wander: 'Wander', walk: 'Walk', look: 'Look', chime: 'Chime', blink: 'Blink', voice: 'Voice',
};

export function partLabel(part: Part) {
  switch (part.kind) {
    case 'key': return `KeyInput("${part.keys}")`;
    case 'look': return `Look('${part.mark}')`;
    case 'blink': return `Blink('${part.mark}')`;
    case 'chime': return `Chime(${part.every})`;
    case 'voice': return `Voice("${part.sound}")`;
    default: return partNames[part.kind];
  }
}

const fence = (position: number): ThingSpec => ({ name: '柵', position, parts: [{ kind: 'look', mark: '#' }] });

/** parts.cs の物の一覧。 */
export const partsThings: ThingSpec[] = [
  fence(0), fence(7),
  { name: '犬', position: 2, parts: [{ kind: 'key', keys: 'aaa..' }, { kind: 'walk' }, { kind: 'look', mark: 'D' }] },
  { name: 'ヒツジ', position: 4, parts: [{ kind: 'wander' }, { kind: 'walk' }, { kind: 'look', mark: 'S' }] },
  { name: '風鈴', position: 0, parts: [{ kind: 'chime', every: 3 }] },
];

/** message.cs の物の一覧(部品どうしが知らせを送り合う)。 */
export const messageThings: ThingSpec[] = [
  fence(0), fence(7),
  { name: '犬', position: 2, parts: [{ kind: 'key', keys: 'aaa..' }, { kind: 'walk' }, { kind: 'look', mark: 'D' }, { kind: 'voice', sound: 'ワン', when: 'ぶつかった' }] },
  { name: 'ヒツジ', position: 4, parts: [{ kind: 'wander' }, { kind: 'walk' }, { kind: 'look', mark: 'S' }, { kind: 'voice', sound: 'メェ', when: '向きを変えた' }] },
];

/** ex1.cs(子ヒツジを足す)。 */
export const lambThings: ThingSpec[] = [
  fence(0), fence(7),
  { name: 'ヒツジ', position: 5, parts: [{ kind: 'wander' }, { kind: 'walk' }, { kind: 'look', mark: 'S' }] },
  { name: '子ヒツジ', position: 1, parts: [{ kind: 'wander' }, { kind: 'walk' }, { kind: 'look', mark: 'l' }] },
];

/** ex2.cs(光ったり消えたりするホタル)。 */
export const fireflyThings: ThingSpec[] = [
  fence(0), fence(7),
  { name: 'ホタル', position: 4, parts: [{ kind: 'wander' }, { kind: 'walk' }, { kind: 'blink', mark: '*' }] },
];

export interface ThingState { name: string; position: number; step: number; blocked: boolean }

export interface RanchFrame {
  frame: number;
  field: string;
  sounds: string[];
  /** このフレームに部品が送った知らせ(message.cs だけ)。 */
  messages: string[];
  /** フレームを終えたときの、物ごとの値。 */
  things: ThingState[];
}

/**
 * 部品を一覧の順に呼んで、1 フレームずつ進めます。
 * messages が true のときは message.cs と同じく、Walk は「ぶつかった」を送り、Wander が聞いて向きを変えます。
 */
export function ranchTrace(specs: ThingSpec[], frames: number, options: { messages?: boolean; field?: string } = {}): RanchFrame[] {
  const things = specs.map((spec) => ({ spec, state: { name: spec.name, position: spec.position, step: 0, blocked: false } }));
  const result: RanchFrame[] = [];
  for (let frame = 1; frame <= frames; frame++) {
    const field = [...(options.field ?? '.'.repeat(fieldSize))];
    const sounds: string[] = [];
    const messages: string[] = [];
    for (const { spec, state } of things) {
      const send = (message: string) => {
        messages.push(`${spec.name}: ${message}`);
        for (const part of spec.parts) {
          if (part.kind === 'wander' && message === 'ぶつかった') {
            state.step = -state.step;
            send('向きを変えた');
          }
          if (part.kind === 'voice' && message === part.when) sounds.push(`${spec.name}「${part.sound}」`);
        }
      };
      for (const part of spec.parts) {
        switch (part.kind) {
          case 'key': {
            const key = part.keys[frame - 1];
            state.step = key === 'a' ? -1 : key === 'd' ? 1 : 0;
            break;
          }
          case 'wander':
            if (state.step === 0) state.step = 1;
            if (!options.messages && state.blocked) state.step = -state.step;
            break;
          case 'walk': {
            const next = state.position + state.step;
            const blocked = state.step !== 0 && (next < 1 || next > fieldSize - 2);
            if (options.messages) {
              if (blocked) send('ぶつかった');
              else state.position = next;
            } else {
              state.blocked = blocked;
              if (!blocked) state.position = next;
            }
            break;
          }
          case 'look':
            field[state.position] = part.mark;
            break;
          case 'blink':
            if (frame % 2 === 1) field[state.position] = part.mark;
            break;
          case 'chime':
            if (frame % part.every === 0) sounds.push(`${spec.name}「チリン」`);
            break;
          case 'voice':
            break;
        }
      }
    }
    result.push({ frame, field: field.join(''), sounds, messages, things: things.map(({ state }) => ({ ...state })) });
  }
  return result;
}

/** C# の例と同じ書式の 1 行。 */
export function ranchLine(frame: RanchFrame) {
  return `${frame.frame}: ${frame.field}${frame.sounds.map((sound) => `  ${sound}`).join('')}`;
}

// ---- big.cs ---------------------------------------------------------------------------------------------

/** big.cs: 犬のクラスにだけ柵の判定があり、写して作ったヒツジは柵を越えてしまう。 */
export function bigTrace(keys = 'aaa') {
  let dog = 2;
  let sheep = 4;
  return [...keys].map((key, index) => {
    const field = [...'#......#'];
    const step = key === 'a' ? -1 : key === 'd' ? 1 : 0;
    const next = dog + step;
    let voice = '';
    if (next >= 1 && next <= 6) dog = next;
    else if (step !== 0) voice = '犬「ワン」';
    field[dog] = 'D';
    sheep += 1;
    field[sheep] = 'S';
    return { frame: index + 1, field: field.join(''), sounds: voice ? [voice] : [], dog, sheep, broken: sheep > 6 };
  });
}

// ---- order.cs -------------------------------------------------------------------------------------------

export const goodOrder: Part[] = [{ kind: 'wander' }, { kind: 'walk' }, { kind: 'look', mark: 'S' }];
export const badOrder: Part[] = [{ kind: 'look', mark: 'S' }, { kind: 'wander' }, { kind: 'walk' }];

export interface OrderStep { frame: number; part: Part; position: number; field: string }

/** order.cs: ヒツジ 1 匹の部品を 1 つずつ呼んだ様子。柵は最初から描いておきます。 */
export function orderTrace(parts: Part[], frames = 3) {
  let position = 3;
  let step = 0;
  let blocked = false;
  const steps: OrderStep[] = [];
  const lines: { frame: number; field: string; position: number }[] = [];
  for (let frame = 1; frame <= frames; frame++) {
    const field = [...'#......#'];
    for (const part of parts) {
      if (part.kind === 'wander') {
        if (step === 0) step = 1;
        if (blocked) step = -step;
      } else if (part.kind === 'walk') {
        const next = position + step;
        blocked = step !== 0 && (next < 1 || next > 6);
        if (!blocked) position = next;
      } else if (part.kind === 'look') {
        field[position] = part.mark;
      }
      steps.push({ frame, part, position, field: field.join('') });
    }
    lines.push({ frame, field: field.join(''), position });
  }
  return { steps, lines };
}
