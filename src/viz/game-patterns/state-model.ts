// 第5回(状態)の図と、ページの C# の例(code/game-patterns/05-state)で同じ計算をします。
// tools/game-patterns-model-4to7.test.mjs が、ここから作った文字を .out と比べます。

export const startBattery = 30;
export const flagsInput = 'cucu';
export const growInput = 'uppccul';

export type DroneState = 'Landed' | 'Flying' | 'Charging';

/** C# の LandedState などの Name と同じ日本語の名前です。 */
export const stateNames: Record<DroneState, string> = { Landed: '着地', Flying: '飛行', Charging: '充電' };

export interface FlagFrame { frame: number; key: string; flying: boolean; charging: boolean; battery: number; broken: boolean }

/** flags.cs: bool の旗 2 本。 */
export function flagsTrace(input = flagsInput): FlagFrame[] {
  let flying = false;
  let charging = false;
  let battery = startBattery;
  return [...input].map((key, index) => {
    if (key === 'u') flying = true;
    if (key === 'l') flying = false;
    if (key === 'c') charging = !charging;
    if (flying) battery -= 10;
    if (charging) battery += 20;
    return { frame: index + 1, key, flying, charging, battery, broken: flying && charging };
  });
}

export interface EnumFrame { frame: number; key: string; before: DroneState; state: DroneState; battery: number; ignored: boolean }

/** enum-switch.cs: enum の 1 つの値で switch する。 */
export function enumTrace(input = flagsInput): EnumFrame[] {
  let state: DroneState = 'Landed';
  let battery = startBattery;
  return [...input].map((key, index) => {
    const before = state;
    if (state === 'Landed') {
      if (key === 'u') state = 'Flying';
      if (key === 'c') state = 'Charging';
    } else if (state === 'Flying') {
      if (key === 'l') state = 'Landed';
    } else if (key === 'c') {
      state = 'Landed';
    }
    if (state === 'Flying') battery -= 10;
    if (state === 'Charging') battery += 20;
    return { frame: index + 1, key, before, state, battery, ignored: before === state };
  });
}

export interface DroneFrame {
  frame: number;
  key: string;
  before: DroneState;
  state: DroneState;
  battery: number;
  propeller: boolean;
  /** このフレームで出た「着陸: この飛行で ○ 枚」などの知らせ。 */
  messages: string[];
  /** 様子が変わったきっかけ(キーか、電池切れか)。 */
  cause: 'key' | 'update' | null;
  photos: number;
}

/** enum-grows.cs: enum のまま、プロペラと写真の数を足した版(電池切れで下りるとき、止め忘れる)。 */
export function growTrace(input = growInput): DroneFrame[] {
  let state: DroneState = 'Landed';
  let battery = startBattery;
  let propeller = false;
  let photos = 0;
  return [...input].map((key, index) => {
    const before = state;
    const messages: string[] = [];
    let cause: DroneFrame['cause'] = null;
    if (state === 'Landed') {
      if (key === 'u') { state = 'Flying'; propeller = true; photos = 0; cause = 'key'; }
      if (key === 'c') { state = 'Charging'; cause = 'key'; }
    } else if (state === 'Flying') {
      if (key === 'p') photos++;
      if (key === 'l') { state = 'Landed'; propeller = false; messages.push(`着陸: この飛行で ${photos} 枚`); cause = 'key'; }
    } else if (key === 'c') {
      state = 'Landed';
      cause = 'key';
    }
    if (state === 'Flying') {
      battery -= 10;
      if (battery === 0) { state = 'Landed'; cause = 'update'; }
    }
    if (state === 'Charging') battery += 20;
    return { frame: index + 1, key, before, state, battery, propeller, messages, cause, photos };
  });
}

/** state-pattern.cs: 様子ごとのクラス。出る仕事・入る仕事は Drone の ChangeTo が必ず呼ぶ。 */
export function patternTrace(input = growInput): DroneFrame[] {
  let state: DroneState = 'Landed';
  let battery = startBattery;
  let propeller = false;
  let photos = 0; // FlyingState の中の数
  const changeTo = (next: DroneState | null, messages: string[]) => {
    if (!next) return false;
    if (state === 'Flying') { propeller = false; messages.push(`着陸: この飛行で ${photos} 枚`); }
    state = next;
    if (state === 'Flying') { propeller = true; photos = 0; }
    return true;
  };
  return [...input].map((key, index) => {
    const before = state;
    const messages: string[] = [];
    let cause: DroneFrame['cause'] = null;
    let next: DroneState | null = null;
    if (state === 'Landed') next = key === 'u' ? 'Flying' : key === 'c' ? 'Charging' : null;
    else if (state === 'Flying') { if (key === 'p') photos++; next = key === 'l' ? 'Landed' : null; }
    else next = key === 'c' ? 'Landed' : null;
    if (changeTo(next, messages)) cause = 'key';
    let auto: DroneState | null = null;
    if (state === 'Flying') { battery -= 10; auto = battery === 0 ? 'Landed' : null; }
    else if (state === 'Charging') battery = Math.min(battery + 20, 100);
    if (changeTo(auto, messages)) cause = 'update';
    return { frame: index + 1, key, before, state, battery, propeller, messages, cause, photos };
  });
}
