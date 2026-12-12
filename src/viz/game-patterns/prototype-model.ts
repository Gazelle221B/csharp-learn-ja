// 第10回(プロトタイプ)の図と、ページの C# の例(code/game-patterns/10-prototype)で同じ計算をします。
// tools/game-patterns-model-8to12.test.mjs が、ここから作った文字を .out と比べます。

export const parkSize = 10;

export interface Snowman { name: string; size: number; x: number }

/** 棚の見本。 */
export const shelf: Snowman[] = [
  { name: 'ちび', size: 1, x: 0 },
  { name: 'のっぽ', size: 3, x: 0 },
];

/** 見本を写して、違う所だけを変える置き方。size を省くと見本の段の数のまま。 */
export interface Placement { sample: string; x: number; size?: number }

/** prototype.cs の置き方。 */
export const placements: Placement[] = [
  { sample: 'ちび', x: 1 },
  { sample: 'ちび', x: 4 },
  { sample: 'のっぽ', x: 6 },
  { sample: 'ちび', x: 8, size: 2 },
];

/** ex1.cs の置き方。 */
export const exercisePlacements: Placement[] = [
  { sample: 'ちび', x: 0 },
  { sample: 'のっぽ', x: 3 },
  { sample: 'ちび', x: 7, size: 2 },
];

/** with で写すのと同じく、見本はそのままで、新しい雪だるまを作ります。 */
export function place(placement: Placement, samples: Snowman[] = shelf): Snowman {
  const sample = samples.find((item) => item.name === placement.sample)!;
  return { ...sample, x: placement.x, size: placement.size ?? sample.size };
}

export function drawPark(park: Snowman[]) {
  let line = '';
  for (let x = 0; x < parkSize; x++) {
    let cell = '.';
    for (const snowman of park) if (snowman.x === x) cell = String(snowman.size);
    line += cell;
  }
  return line;
}

// ---- shallow.cs・deep.cs・ex2.cs ------------------------------------------------------------------------

export interface Decorated { name: string; x: number; items: string[] }

/**
 * 見本から 2 つ写し、右の写しに飾りを 1 つ足します。
 * deep が false のときは shallow.cs と同じく、3 つが 1 本のリストを指します(同じ配列を使う)。
 * deep が true のときは Copy と同じく、写すたびに新しいリストを作ります。
 */
export function decorate(options: { deep: boolean; items?: string[]; xs?: [number, number]; added?: string }) {
  const { deep, items = ['バケツの帽子'], xs = [2, 5], added = 'マフラー' } = options;
  const sample: Decorated = { name: '帽子つき', x: 0, items: [...items] };
  const copy = (x: number): Decorated => ({ ...sample, x, items: deep ? [...sample.items] : sample.items });
  const left = copy(xs[0]);
  const right = copy(xs[1]);
  right.items.push(added);
  return { sample, left, right, sameList: sample.items === left.items };
}

export const decoratedLine = (snowman: Decorated) => `${snowman.name} 位置 ${snowman.x}: ${snowman.items.join('・')}`;

// ---- compare.cs -----------------------------------------------------------------------------------------

/** compare.cs: 置いた後で見本(写す)と種類(指す)を 2 段に変えると、写した物だけが 1 段のまま。 */
export function compareAfterChange(newSize = 2) {
  const sample = { size: 1 };
  const copies = [{ size: sample.size }, { size: sample.size }];
  sample.size = newSize;
  const kind = { size: 1 };
  const pointing = [{ kind }, { kind }];
  kind.size = newSize;
  return {
    copies: copies.map((item) => item.size), sample: sample.size,
    pointing: pointing.map((item) => item.kind.size), kind: kind.size,
  };
}
