import type { ConceptDiagram } from '../reference/concept-diagram';

export const snackCountDiagrams = {
  groups: {
    summary: '実行例の3袋は8個ずつ三つのまとまりになり、ばらの5個と合わせて29個になります。',
    rows: [
      [{ id: 'packs', label: '1行目・未開封', detail: '3袋' }, { id: 'loose', label: '2行目・袋の外', detail: '5個' }],
      [{ id: 'pack1', label: '1袋目', detail: '8個' }, { id: 'pack2', label: '2袋目', detail: '8個' }, { id: 'pack3', label: '3袋目', detail: '8個' }, { id: 'outside', label: 'ばら', detail: '5個' }],
      [{ id: 'inside', label: '袋の中の小計', detail: '24個' }, { id: 'outsideCount', label: '袋の外の小計', detail: '5個' }],
      [{ id: 'total', label: '合わせた数', detail: '29個', tone: 'success' }],
    ],
    edges: [['packs', 'pack1'], ['packs', 'pack2'], ['packs', 'pack3'], ['loose', 'outside'], ['pack1', 'inside'], ['pack2', 'inside'], ['pack3', 'inside'], ['outside', 'outsideCount'], ['inside', 'total'], ['outsideCount', 'total']],
  },
  noPacks: {
    summary: '袋が0の実行例では8個のまとまりが一つもなく、袋の外の7個だけが合計に入ります。',
    rows: [
      [{ id: 'packs', label: '未開封の袋', detail: '0袋' }, { id: 'loose', label: 'ばらの個数', detail: '7個' }],
      [{ id: 'noGroup', label: '8個のまとまりなし', detail: '袋の中は0個' }, { id: 'looseCount', label: 'そのまま数える', detail: '袋の外は7個' }],
      [{ id: 'all', label: '袋の中と袋の外', detail: '0個 ＋ 7個' }],
      [{ id: 'out', label: '合計の表示', detail: 'ビスケット: 7個', tone: 'success' }],
    ],
    edges: [['packs', 'noGroup'], ['loose', 'looseCount'], ['noGroup', 'all'], ['looseCount', 'all'], ['all', 'out']],
  },
  limits: {
    summary: '二つの入力をともに下限の0、または上限の1000にすると、合計はそれぞれ0個と9000個になります。',
    rows: [
      [{ id: 'min', label: 'どちらも下限', detail: '0袋・ばら0個' }, { id: 'max', label: 'どちらも上限', detail: '1000袋・ばら1000個' }],
      [{ id: 'minPacks', label: '袋の中', detail: '8個 × 0袋 → 0個' }, { id: 'maxPacks', label: '袋の中', detail: '8個 × 1000袋 → 8000個' }],
      [{ id: 'minTotal', label: '袋の外も合わせる', detail: '0個 ＋ 0個' }, { id: 'maxTotal', label: '袋の外も合わせる', detail: '8000個 ＋ 1000個' }],
      [{ id: 'minOut', label: '下限での表示', detail: 'ビスケット: 0個', tone: 'success' }, { id: 'maxOut', label: '上限での表示', detail: 'ビスケット: 9000個', tone: 'success' }],
    ],
    edges: [['min', 'minPacks'], ['max', 'maxPacks'], ['minPacks', 'minTotal'], ['maxPacks', 'maxTotal'], ['minTotal', 'minOut'], ['maxTotal', 'maxOut']],
  },
} satisfies Record<string, ConceptDiagram>;

export const umbrellaTagDiagrams = {
  prompt: {
    summary: '最初の案内を出す時点では名前は届いておらず、名前を使うのは入力を読んだ後の2行目です。',
    rows: [
      [{ id: 'start', label: '入力を読む前' }],
      [{ id: 'prompt', label: '出力の1行目', detail: '持ち主の名前を入力してください。' }],
      [{ id: 'input', label: 'ここで名前が届く', detail: '  ひなた  ' }],
      [{ id: 'name', label: '名前の部分', detail: 'ひなた' }],
      [{ id: 'tag', label: '出力の2行目', detail: 'かさ札[ひなた]', tone: 'success' }],
    ],
    edges: [['start', 'prompt'], ['prompt', 'input'], ['input', 'name'], ['name', 'tag']],
  },
  positions: {
    summary: 'どちらの例でも札の外枠は同じで、角かっこの間にだけ、両端の空白を除いた名前が入ります。',
    rows: [
      [{ id: 'firstInput', label: '両端に空白', detail: '  ひなた  ' }, { id: 'secondInput', label: '途中に空白', detail: 'のぞみ みなと' }],
      [{ id: 'firstName', label: '最初の例で入る名前', detail: 'ひなた' }, { id: 'secondName', label: '次の例で入る名前', detail: 'のぞみ みなと' }],
      [{ id: 'frameStart', label: '札の左側', detail: 'かさ札[' }, { id: 'name', label: '角かっこの間', detail: '名前' }, { id: 'frameEnd', label: '札の右側', detail: ']' }],
      [{ id: 'firstTag', label: '最初の例の札', detail: 'かさ札[ひなた]', tone: 'success' }, { id: 'secondTag', label: '次の例の札', detail: 'かさ札[のぞみ みなと]', tone: 'success' }],
    ],
    edges: [['firstInput', 'firstName'], ['secondInput', 'secondName'], ['firstName', 'name'], ['secondName', 'name'], ['frameStart', 'firstTag'], ['frameStart', 'secondTag'], ['name', 'firstTag'], ['name', 'secondTag'], ['frameEnd', 'firstTag'], ['frameEnd', 'secondTag']],
  },
  empty: {
    summary: '空の行、空白だけの行、入力が一行もない場合は、いずれも最初の案内に続いて角かっこが空の札を表示します。',
    rows: [
      [{ id: 'blank', label: '空の行' }, { id: 'spaces', label: '空白だけの行' }, { id: 'missing', label: '入力が0行' }],
      [{ id: 'blankName', label: '元から文字がない' }, { id: 'spacesName', label: '両端の空白を除くと文字がない' }, { id: 'missingName', label: '読む行がない' }],
      [{ id: 'name', label: '札に入れる名前は空' }],
      [{ id: 'out', label: '案内の後に出す札', detail: 'かさ札[]', tone: 'success' }],
    ],
    edges: [['blank', 'blankName'], ['spaces', 'spacesName'], ['missing', 'missingName'], ['blankName', 'name'], ['spacesName', 'name'], ['missingName', 'name'], ['name', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;
