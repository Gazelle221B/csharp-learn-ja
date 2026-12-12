// 第13回(フライウェイト)の図と、ページの C# の例(code/game-patterns/13-flyweight)で同じ計算をします。
// tools/game-patterns-model-13to17.test.mjs が、ここから作った文字を .out と比べます。

/** 種類ごとの値。絵は 5 文字 × 3 行(15 文字)。 */
export interface FishKind { name: string; mark: string; rows: string; speed: number }

export const medaka: FishKind = { name: 'メダカ', mark: 'm', rows: '......<o>......', speed: 2 };
export const goldfish: FishKind = { name: '金魚', mark: 'G', rows: '..__.<(o)>..~~.', speed: 1 };
export const shrimp: FishKind = { name: 'エビ', mark: 'e', rows: '....._/)>......', speed: 1 };

export const pictureLetters = medaka.rows.length;

/**
 * メダカを medakaCount 匹と金魚を goldfishCount 匹入れたとき、作った絵の枚数と、絵の文字の合計を数えます。
 * shared が false なら copies.cs(魚ごとに絵を作る)、true なら shared.cs(種類ごとに 1 枚)と同じです。
 */
export function tankCounts(medakaCount: number, goldfishCount: number, shared: boolean) {
  const fish = medakaCount + goldfishCount;
  const kinds = (medakaCount > 0 ? 1 : 0) + (goldfishCount > 0 ? 1 : 0);
  const pictures = shared ? kinds : fish;
  return { fish, pictures, letters: pictures * pictureLetters, arrows: shared ? fish : 0, sameFirstTwo: shared };
}

export interface Swimmer { kind: FishKind; x: number }

/** shared.cs・ex2.cs: 種類の速さだけ右へ進め、width で割った余りにします。 */
export function swimTrace(start: Swimmer[], width: number, frames: number) {
  const fishes = start.map((fish) => ({ ...fish }));
  const lines: string[] = [];
  for (let frame = 1; frame <= frames; frame++) {
    for (const fish of fishes) fish.x = (fish.x + fish.kind.speed) % width;
    lines.push(drawTank(fishes, width));
  }
  return lines;
}

export function drawTank(fishes: Swimmer[], width: number) {
  const line: string[] = Array(width).fill('.');
  for (const fish of fishes) line[fish.x] = fish.kind.mark;
  return line.join('');
}

export const sharedSwimmers: Swimmer[] = [{ kind: medaka, x: 0 }, { kind: medaka, x: 4 }, { kind: goldfish, x: 8 }];
export const exerciseShrimp: FishKind = { ...shrimp, speed: 3 };
export const exerciseSwimmers: Swimmer[] = [{ kind: medaka, x: 1 }, { kind: exerciseShrimp, x: 2 }, { kind: medaka, x: 6 }];

export interface ShelfRequest { name: string; made: boolean; madeSoFar: string[]; asked: number }

/** shelf.cs・ex1.cs: 名前を順に頼み、作ったか(初めてか)と、それまでに作った種類を記録します。 */
export function shelfTrace(names: string[]) {
  const made: string[] = [];
  return names.map((name, i): ShelfRequest => {
    const isNew = !made.includes(name);
    if (isNew) made.push(name);
    return { name, made: isNew, madeSoFar: [...made], asked: i + 1 };
  });
}

/** shelf.cs の頼む順(メダカ 80 回、金魚 20 回)。 */
export const shelfOrder: string[] = [...Array<string>(80).fill('メダカ'), ...Array<string>(20).fill('金魚')];

/** ex1.cs の頼む順。 */
export const exerciseOrder = [...'mmmGmmeGmm'].map((mark) => (mark === 'm' ? 'メダカ' : mark === 'G' ? '金魚' : 'エビ'));

/** readonly.cs: 2 匹目のメダカだけを白くしたつもりの結果。 */
export function paleTrace() {
  const names = ['メダカ', 'メダカ', '金魚'];
  const kindColor: Record<string, string> = { メダカ: '茶', 金魚: '赤' };
  // 分け合う種類の色を書き換えると、同じ種類の魚がみんな白くなる
  const sharedChanged: Record<string, string> = { ...kindColor, メダカ: '白' };
  const open = names.map((name) => ({ name, color: sharedChanged[name]! }));
  // 魚の値(Pale)だけを変えると、2 匹目だけが白くなる
  const own = names.map((name, i) => ({ name, color: i === 1 ? '白' : kindColor[name]! }));
  return { open, own };
}
