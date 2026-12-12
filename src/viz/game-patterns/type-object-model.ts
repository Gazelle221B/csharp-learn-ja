// 第9回(型オブジェクト)の図と、ページの C# の例(code/game-patterns/09-type-object)で同じ計算をします。
// tools/game-patterns-model-8to12.test.mjs が、ここから作った文字を .out と比べます。

export interface BlockKind {
  name: string;
  mark: string;
  hardness: number;
  points: number;
  /** 親から受け継いだ種類なら、その親の名前。 */
  parent?: string;
  /** behavior.cs の、壊れたときの動きの名前。 */
  effect?: string;
}

/** type-object.cs の 3 種類。 */
export const baseKinds: BlockKind[] = [
  { name: 'ふつう', mark: '#', hardness: 1, points: 10 },
  { name: 'かたい', mark: '@', hardness: 3, points: 30 },
  { name: '氷', mark: '~', hardness: 2, points: 15 },
];

export function kindLine(kind: BlockKind) {
  return `  ${kind.name} ${kind.mark} 硬さ ${kind.hardness} 点 ${kind.points}${kind.parent ? `(親 ${kind.parent})` : ''}`;
}

/** data.cs と ex1.cs: 1 行に 1 種類(名前,記号,硬さ,点)の文字を読む。 */
export function loadKinds(text: string): BlockKind[] {
  return text.trim().split('\n').map((line) => {
    const [name, mark, hardness, points] = line.trim().split(',');
    return { name: name!, mark: mark!, hardness: Number(hardness), points: Number(points) };
  });
}

/** parent.cs と ex2.cs: 空いている値は、先に読んだ親の種類から受け継ぐ。 */
export function loadWithParents(text: string): BlockKind[] {
  const kinds: BlockKind[] = [];
  for (const line of text.trim().split('\n')) {
    const [name, mark, hardness, points, parentName] = line.trim().split(',');
    const parent = parentName ? kinds.find((kind) => kind.name === parentName) : undefined;
    kinds.push({
      name: name!, mark: mark!,
      hardness: hardness ? Number(hardness) : parent!.hardness,
      points: points ? Number(points) : parent!.points,
      parent: parent?.name,
    });
  }
  return kinds;
}

export const firstData = 'ふつう,#,1,10\nかたい,@,3,30\n氷,~,2,15';
export const tunedData = 'ふつう,#,1,10\nかたい,@,2,30\n氷,~,2,15';
export const parentData = 'ふつう,#,1,10,\nかたい,@,3,30,\n金,$,,100,かたい\n銀,%,,50,かたい';

export interface Block { kind: BlockKind; hits: number }

export function drawBlocks(blocks: Block[]) {
  return blocks.map((block) => (block.hits > 0 ? `${block.kind.mark}${block.hits}` : '..')).join(' ');
}

export interface HitFrame {
  frame: number;
  /** 当てたブロックの、左から数えた番号(0 から)。 */
  target: number;
  broken: boolean;
  /** 爆発で一緒に壊れたブロックの番号。 */
  alsoBroken: number[];
  drawn: string;
  score: number;
  hits: number[];
}

/**
 * ボールは毎フレーム、残っているいちばん左のブロックに当たります。
 * frames を省くと、全部崩れるまで続けます。
 */
export function hitTrace(kinds: BlockKind[], layout: string, frames?: number): HitFrame[] {
  const blocks: Block[] = [...layout].map((mark) => {
    const kind = kinds.find((item) => item.mark === mark)!;
    return { kind, hits: kind.hardness };
  });
  const result: HitFrame[] = [];
  let score = 0;
  while (frames === undefined ? blocks.some((block) => block.hits > 0) : result.length < frames) {
    const target = blocks.findIndex((block) => block.hits > 0);
    const block = blocks[target]!;
    block.hits--;
    const broken = block.hits === 0;
    const alsoBroken: number[] = [];
    if (broken) {
      score += block.kind.points;
      if (block.kind.effect === '爆発') {
        for (const side of [target - 1, target + 1]) {
          const neighbor = blocks[side];
          if (neighbor && neighbor.hits > 0) {
            neighbor.hits = 0;
            score += neighbor.kind.points;
            alsoBroken.push(side);
          }
        }
      }
    }
    result.push({ frame: result.length + 1, target, broken, alsoBroken, drawn: drawBlocks(blocks), score, hits: blocks.map((item) => item.hits) });
  }
  return result;
}

/** behavior.cs の種類。回転(動き「回る」)はコードに用意されていないので、読めない。 */
export const behaviorKinds: BlockKind[] = [
  { name: 'ふつう', mark: '#', hardness: 1, points: 10, effect: 'なし' },
  { name: 'かたい', mark: '@', hardness: 3, points: 30, effect: 'なし' },
  { name: '爆弾', mark: '*', hardness: 1, points: 5, effect: '爆発' },
];
export const unreadKind = { name: '回転', effect: '回る' };

// ---- subclass.cs ----------------------------------------------------------------------------------------

/** subclass.cs: 種類ごとのサブクラス。Make の switch が知っているのは # と @ だけ。 */
export const subclassKnown: BlockKind[] = baseKinds.slice(0, 2);

export function subclassMake(layout: string) {
  const lines: string[] = [];
  for (const mark of layout) {
    const kind = subclassKnown.find((item) => item.mark === mark);
    if (!kind) {
      lines.push(`  作れない: ${mark} は知らない記号です`);
      break;
    }
    lines.push(kindLine(kind));
  }
  return lines;
}
