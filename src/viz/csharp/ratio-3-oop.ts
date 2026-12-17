import type { ConceptDiagram } from '../reference/concept-diagram';

export const interfacesDiagrams = {
  abilities: {
    summary: 'Duck は飛ぶ約束と泳ぐ約束の両方を満たし、Fish は泳ぐ約束だけを満たすので、それぞれの呼び出し先が変わります。',
    rows: [
      [
        { id: 'abilities-0-0', label: 'duck が指すもの', detail: 'Duck「ダック」', tone: 'reference' },
        { id: 'abilities-0-1', label: 'fish が指すもの', detail: 'Fish「サバ」', tone: 'reference' },
      ],
      [
        { id: 'abilities-1-0', label: '持っている約束', detail: 'IFlyable ／ ISwimmable' },
        { id: 'abilities-1-1', label: '持っている約束', detail: 'ISwimmable' },
      ],
      [
        { id: 'abilities-2-0', label: '呼び出す順', detail: 'Fly() → Swim()' },
        { id: 'abilities-2-1', label: '呼び出す操作', detail: 'Swim()' },
      ],
      [
        { id: 'abilities-3-0', label: '実際に動く場所', detail: 'Duck の Fly・Swim' },
        { id: 'abilities-3-1', label: '実際に動く場所', detail: 'Fish の Swim' },
      ],
      [
        { id: 'abilities-4-0', label: '画面へ', detail: 'ダック が飛ぶ\nダック が泳ぐ', tone: 'success' },
        { id: 'abilities-4-1', label: '画面へ', detail: 'サバ が泳ぐ', tone: 'success' },
      ],
    ],
    edges: [
      ['abilities-0-0', 'abilities-1-0'],
      ['abilities-0-1', 'abilities-1-1'],
      ['abilities-1-0', 'abilities-2-0'],
      ['abilities-1-1', 'abilities-2-1'],
      ['abilities-2-0', 'abilities-3-0'],
      ['abilities-2-1', 'abilities-3-1'],
      ['abilities-3-0', 'abilities-4-0'],
      ['abilities-3-1', 'abilities-4-1'],
    ],
  },
  greetCalls: {
    summary: 'Greet に Robot(1) と Person("次郎") を渡すと、同じ target.DisplayName の読み取りが別々のクラスへ届き、あいさつに名前が戻ります。',
    rows: [
      [
        { id: 'greetCalls-0-0', label: '1 回目に渡す', detail: 'Robot(1)', tone: 'reference' },
        { id: 'greetCalls-0-1', label: '2 回目に渡す', detail: 'Person("次郎")', tone: 'reference' },
      ],
      [
        { id: 'greetCalls-1-0', label: 'Greet の target', detail: 'INamed として受け取る' },
        { id: 'greetCalls-1-1', label: 'Greet の target', detail: 'INamed として受け取る' },
      ],
      [
        { id: 'greetCalls-2-0', label: 'target.DisplayName', detail: 'Robot が番号を読む' },
        { id: 'greetCalls-2-1', label: 'target.DisplayName', detail: 'Person が名前を読む' },
      ],
      [
        { id: 'greetCalls-3-0', label: '返る名前', detail: 'ロボット1号', tone: 'value' },
        { id: 'greetCalls-3-1', label: '返る名前', detail: '次郎', tone: 'value' },
      ],
      [
        { id: 'greetCalls-4-0', label: 'Greet の表示', detail: 'こんにちは、ロボット1号', tone: 'success' },
        { id: 'greetCalls-4-1', label: 'Greet の表示', detail: 'こんにちは、次郎', tone: 'success' },
      ],
    ],
    edges: [
      ['greetCalls-0-0', 'greetCalls-1-0'],
      ['greetCalls-0-1', 'greetCalls-1-1'],
      ['greetCalls-1-0', 'greetCalls-2-0'],
      ['greetCalls-1-1', 'greetCalls-2-1'],
      ['greetCalls-2-0', 'greetCalls-3-0'],
      ['greetCalls-2-1', 'greetCalls-3-1'],
      ['greetCalls-3-0', 'greetCalls-4-0'],
      ['greetCalls-3-1', 'greetCalls-4-1'],
    ],
  },
  visibleMembers: {
    summary: '同じ Duck を指していても、IFlyable から見えるのは Fly だけで、ISwimmable として確かめた先で Swim を呼べます。',
    rows: [
      [
        { id: 'visibleMembers-0-0', label: '元の実体', detail: 'Duck', tone: 'reference' },
      ],
      [
        { id: 'visibleMembers-1-0', label: 'IFlyable として見る', detail: 'Fly の約束' },
        { id: 'visibleMembers-1-1', label: 'ISwimmable として見る', detail: 'Swim の約束' },
      ],
      [
        { id: 'visibleMembers-2-0', label: 'その型から使える操作', detail: 'Fly()' },
        { id: 'visibleMembers-2-1', label: 'その型から使える操作', detail: 'Swim()' },
      ],
      [
        { id: 'visibleMembers-3-0', label: 'Swim() を使いたい', detail: 'is ISwimmable s で確認' },
        { id: 'visibleMembers-3-1', label: 's が指す相手', detail: '同じ Duck', tone: 'reference' },
      ],
      [
        { id: 'visibleMembers-4-0', label: '確認できた先', detail: 's.Swim() → Duck の Swim', tone: 'success' },
      ],
    ],
    edges: [
      ['visibleMembers-0-0', 'visibleMembers-1-0'],
      ['visibleMembers-0-0', 'visibleMembers-1-1'],
      ['visibleMembers-1-0', 'visibleMembers-2-0'],
      ['visibleMembers-1-1', 'visibleMembers-2-1'],
      ['visibleMembers-2-0', 'visibleMembers-3-0'],
      ['visibleMembers-2-1', 'visibleMembers-3-1'],
      ['visibleMembers-3-0', 'visibleMembers-4-0'],
      ['visibleMembers-3-1', 'visibleMembers-4-0'],
    ],
  },
  defaultWarning: {
    summary: '同じ Warn の呼び出しでも、PlainLogger は ILogger の既定の処理を通り、TaggedLogger は自分の処理を通って Log に届きます。',
    rows: [
      [
        { id: 'defaultWarning-0-0', label: 'plain.Warn に渡す', detail: 'ディスク残量が少ない' },
        { id: 'defaultWarning-0-1', label: 'tagged.Warn に渡す', detail: 'ディスク残量が少ない' },
      ],
      [
        { id: 'defaultWarning-1-0', label: 'ILogger の Warn', detail: '警告: を付ける' },
        { id: 'defaultWarning-1-1', label: 'TaggedLogger の Warn', detail: '!! を付ける' },
      ],
      [
        { id: 'defaultWarning-2-0', label: 'Log に届く文字列', detail: '警告: ディスク残量が少ない' },
        { id: 'defaultWarning-2-1', label: 'Log に届く文字列', detail: '!! ディスク残量が少ない' },
      ],
      [
        { id: 'defaultWarning-3-0', label: 'PlainLogger の Log', detail: '受け取ったまま表示' },
        { id: 'defaultWarning-3-1', label: 'TaggedLogger の Log', detail: '[tag] を付けて表示' },
      ],
      [
        { id: 'defaultWarning-4-0', label: '画面へ', detail: '警告: ディスク残量が少ない', tone: 'success' },
        { id: 'defaultWarning-4-1', label: '画面へ', detail: '[tag] !! ディスク残量が少ない', tone: 'success' },
      ],
    ],
    edges: [
      ['defaultWarning-0-0', 'defaultWarning-1-0'],
      ['defaultWarning-0-1', 'defaultWarning-1-1'],
      ['defaultWarning-1-0', 'defaultWarning-2-0'],
      ['defaultWarning-1-1', 'defaultWarning-2-1'],
      ['defaultWarning-2-0', 'defaultWarning-3-0'],
      ['defaultWarning-2-1', 'defaultWarning-3-1'],
      ['defaultWarning-3-0', 'defaultWarning-4-0'],
      ['defaultWarning-3-1', 'defaultWarning-4-1'],
    ],
  },
  scoreSort: {
    summary: '学生の比較では相手の点数から自分の点数を比べるため、95 点の太郎が 82 点の花子より前に並びます。',
    rows: [
      [
        { id: 'scoreSort-0-0', label: '並べ替え前', detail: '花子 82 → 太郎 95 → 次郎 70' },
      ],
      [
        { id: 'scoreSort-1-0', label: '太郎と花子を比較', detail: '自分 95 ／ 相手 82' },
      ],
      [
        { id: 'scoreSort-2-0', label: 'CompareTo の向き', detail: '82.CompareTo(95)' },
      ],
      [
        { id: 'scoreSort-3-0', label: '返る符号', detail: '負 → 自分の太郎が先', tone: 'value' },
      ],
      [
        { id: 'scoreSort-4-0', label: 'Sort 後の順', detail: '太郎 95 → 花子 82 → 次郎 70', tone: 'success' },
      ],
    ],
    edges: [
      ['scoreSort-0-0', 'scoreSort-1-0'],
      ['scoreSort-1-0', 'scoreSort-2-0'],
      ['scoreSort-2-0', 'scoreSort-3-0'],
      ['scoreSort-3-0', 'scoreSort-4-0'],
    ],
  },
  sumSources: {
    summary: 'Sum はどの入れ物でも total に順に足しますが、HashSet の重複した 6 は 1 つになり、合計は 13 になります。',
    rows: [
      [
        { id: 'sumSources-0-0', label: 'array', detail: '3 ／ 1 ／ 4' },
        { id: 'sumSources-0-1', label: 'list', detail: '1 ／ 5 ／ 9 ／ 2' },
        { id: 'sumSources-0-2', label: 'set', detail: '6 ／ 6 ／ 7' },
      ],
      [
        { id: 'sumSources-1-0', label: '取り出せる値', detail: '3 ／ 1 ／ 4' },
        { id: 'sumSources-1-1', label: '取り出せる値', detail: '1 ／ 5 ／ 9 ／ 2' },
        { id: 'sumSources-1-2', label: '重複は 1 つ', detail: '6 ／ 7' },
      ],
      [
        { id: 'sumSources-2-0', label: 'Sum の入り口', detail: 'IEnumerable<int>' },
        { id: 'sumSources-2-1', label: 'Sum の入り口', detail: 'IEnumerable<int>' },
        { id: 'sumSources-2-2', label: 'Sum の入り口', detail: 'IEnumerable<int>' },
      ],
      [
        { id: 'sumSources-3-0', label: 'total の変化', detail: '0 → 3 → 4 → 8', tone: 'value' },
        { id: 'sumSources-3-1', label: 'total の変化', detail: '0 → 1 → 6 → 15 → 17', tone: 'value' },
        { id: 'sumSources-3-2', label: 'total の変化', detail: '0 → 6 → 13', tone: 'value' },
      ],
      [
        { id: 'sumSources-4-0', label: '返す合計', detail: '8', tone: 'success' },
        { id: 'sumSources-4-1', label: '返す合計', detail: '17', tone: 'success' },
        { id: 'sumSources-4-2', label: '返す合計', detail: '13', tone: 'success' },
      ],
    ],
    edges: [
      ['sumSources-0-0', 'sumSources-1-0'],
      ['sumSources-0-1', 'sumSources-1-1'],
      ['sumSources-0-2', 'sumSources-1-2'],
      ['sumSources-1-0', 'sumSources-2-0'],
      ['sumSources-1-1', 'sumSources-2-1'],
      ['sumSources-1-2', 'sumSources-2-2'],
      ['sumSources-2-0', 'sumSources-3-0'],
      ['sumSources-2-1', 'sumSources-3-1'],
      ['sumSources-2-2', 'sumSources-3-2'],
      ['sumSources-3-0', 'sumSources-4-0'],
      ['sumSources-3-1', 'sumSources-4-1'],
      ['sumSources-3-2', 'sumSources-4-2'],
    ],
  },
  greeters: {
    summary: 'あいさつの演習では同じ Ken を Greet に渡しても、配列から取り出した実体によって組み立てる文字列が変わります。',
    rows: [
      [
        { id: 'greeters-0-0', label: 'greeters の 1 個目', detail: 'Japanese', tone: 'reference' },
        { id: 'greeters-0-1', label: 'greeters の 2 個目', detail: 'English', tone: 'reference' },
      ],
      [
        { id: 'greeters-1-0', label: 'foreach で取り出す g', detail: 'IGreeter' },
        { id: 'greeters-1-1', label: 'foreach で取り出す g', detail: 'IGreeter' },
      ],
      [
        { id: 'greeters-2-0', label: '同じ引数を渡す', detail: 'Greet("Ken")' },
        { id: 'greeters-2-1', label: '同じ引数を渡す', detail: 'Greet("Ken")' },
      ],
      [
        { id: 'greeters-3-0', label: '実際に使う処理', detail: 'Japanese.Greet' },
        { id: 'greeters-3-1', label: '実際に使う処理', detail: 'English.Greet' },
      ],
      [
        { id: 'greeters-4-0', label: '返って表示される', detail: 'こんにちは、Ken さん', tone: 'success' },
        { id: 'greeters-4-1', label: '返って表示される', detail: 'Hello, Ken!', tone: 'success' },
      ],
    ],
    edges: [
      ['greeters-0-0', 'greeters-1-0'],
      ['greeters-0-1', 'greeters-1-1'],
      ['greeters-1-0', 'greeters-2-0'],
      ['greeters-1-1', 'greeters-2-1'],
      ['greeters-2-0', 'greeters-3-0'],
      ['greeters-2-1', 'greeters-3-1'],
      ['greeters-3-0', 'greeters-4-0'],
      ['greeters-3-1', 'greeters-4-1'],
    ],
  },
  smartphone: {
    summary: 'スマートフォンの演習では 1 台の Pixel を camera と call の両方が指し、それぞれの約束を通して撮影と発信を頼みます。',
    rows: [
      [
        { id: 'smartphone-0-0', label: 'phone の実体', detail: 'Smartphone「Pixel」', tone: 'reference' },
      ],
      [
        { id: 'smartphone-1-0', label: 'camera が指す相手', detail: '同じ Pixel', tone: 'reference' },
        { id: 'smartphone-1-1', label: 'call が指す相手', detail: '同じ Pixel', tone: 'reference' },
      ],
      [
        { id: 'smartphone-2-0', label: 'ICamera の操作', detail: 'TakePhoto()' },
        { id: 'smartphone-2-1', label: 'IPhone の操作', detail: 'Dial("0120")' },
      ],
      [
        { id: 'smartphone-3-0', label: 'Smartphone に届く', detail: '保存した model を使う' },
        { id: 'smartphone-3-1', label: 'Smartphone に届く', detail: 'model と number を使う' },
      ],
      [
        { id: 'smartphone-4-0', label: '撮影の結果', detail: 'Pixel で撮影', tone: 'success' },
        { id: 'smartphone-4-1', label: '発信の結果', detail: 'Pixel から 0120 に発信', tone: 'success' },
      ],
    ],
    edges: [
      ['smartphone-0-0', 'smartphone-1-0'],
      ['smartphone-0-0', 'smartphone-1-1'],
      ['smartphone-1-0', 'smartphone-2-0'],
      ['smartphone-1-1', 'smartphone-2-1'],
      ['smartphone-2-0', 'smartphone-3-0'],
      ['smartphone-2-1', 'smartphone-3-1'],
      ['smartphone-3-0', 'smartphone-4-0'],
      ['smartphone-3-1', 'smartphone-4-1'],
    ],
  },
  wordSort: {
    summary: '単語の演習では単語そのものの順ではなく文字数を比べ、3 文字の fig から 8 文字の cherries まで、短い順に並べます。',
    rows: [
      [
        { id: 'wordSort-0-0', label: '最初の並び', detail: 'banana → fig → cherries → kiwi → apple' },
      ],
      [
        { id: 'wordSort-1-0', label: '比較に使う値', detail: '6 → 3 → 8 → 4 → 5', tone: 'value' },
      ],
      [
        { id: 'wordSort-2-0', label: 'fig と banana', detail: '3.CompareTo(6) → 負' },
      ],
      [
        { id: 'wordSort-3-0', label: '短いほうを先へ', detail: 'fig が banana より前' },
      ],
      [
        { id: 'wordSort-4-0', label: 'Sort 後', detail: 'fig → kiwi → apple → banana → cherries', tone: 'success' },
      ],
    ],
    edges: [
      ['wordSort-0-0', 'wordSort-1-0'],
      ['wordSort-1-0', 'wordSort-2-0'],
      ['wordSort-2-0', 'wordSort-3-0'],
      ['wordSort-3-0', 'wordSort-4-0'],
    ],
  },
  publicContracts: {
    summary: 'Duck と Fish のメンバーは約束と名前が合うだけでなく、クラスの外から呼べる public の操作としてそろっています。',
    rows: [
      [
        { id: 'publicContracts-0-0', label: 'IFlyable の約束', detail: 'Fly()' },
        { id: 'publicContracts-0-1', label: 'ISwimmable の約束', detail: 'Swim()' },
      ],
      [
        { id: 'publicContracts-1-0', label: 'Duck が用意する', detail: 'public Fly()' },
        { id: 'publicContracts-1-1', label: 'Duck が用意する', detail: 'public Swim()' },
      ],
      [
        { id: 'publicContracts-2-0', label: '外から頼める', detail: 'duck.Fly()' },
        { id: 'publicContracts-2-1', label: '外から頼める', detail: 'duck.Swim()' },
      ],
      [
        { id: 'publicContracts-3-0', label: '同じ泳ぐ約束', detail: 'ISwimmable の Swim()' },
      ],
      [
        { id: 'publicContracts-4-0', label: 'Fish にも必要', detail: 'public Swim()' },
      ],
      [
        { id: 'publicContracts-5-0', label: 'Fish の外から呼ぶ', detail: 'fish.Swim()', tone: 'success' },
      ],
    ],
    edges: [
      ['publicContracts-0-0', 'publicContracts-1-0'],
      ['publicContracts-0-1', 'publicContracts-1-1'],
      ['publicContracts-1-0', 'publicContracts-2-0'],
      ['publicContracts-1-1', 'publicContracts-2-1'],
      ['publicContracts-2-1', 'publicContracts-3-0'],
      ['publicContracts-3-0', 'publicContracts-4-0'],
      ['publicContracts-4-0', 'publicContracts-5-0'],
    ],
  },
  namedVisits: {
    summary: 'things の foreach は Person、Robot、Person を順に取り出し、同じ DisplayName からそれぞれの名前を表示します。',
    rows: [
      [
        { id: 'namedVisits-0-0', label: 'things の順番', detail: 'Person 花子 → Robot 7 → Person 太郎' },
      ],
      [
        { id: 'namedVisits-1-0', label: '1 回目の thing', detail: 'Person 花子', tone: 'reference' },
      ],
      [
        { id: 'namedVisits-2-0', label: 'DisplayName を読む', detail: '花子 → 画面へ', tone: 'success' },
      ],
      [
        { id: 'namedVisits-3-0', label: '2 回目の thing', detail: 'Robot 7', tone: 'reference' },
      ],
      [
        { id: 'namedVisits-4-0', label: 'DisplayName を読む', detail: 'ロボット7号 → 画面へ', tone: 'success' },
      ],
      [
        { id: 'namedVisits-5-0', label: '3 回目の thing', detail: 'Person 太郎', tone: 'reference' },
      ],
      [
        { id: 'namedVisits-6-0', label: 'DisplayName を読む', detail: '太郎 → 画面へ', tone: 'success' },
      ],
    ],
    edges: [
      ['namedVisits-0-0', 'namedVisits-1-0'],
      ['namedVisits-1-0', 'namedVisits-2-0'],
      ['namedVisits-2-0', 'namedVisits-3-0'],
      ['namedVisits-3-0', 'namedVisits-4-0'],
      ['namedVisits-4-0', 'namedVisits-5-0'],
      ['namedVisits-5-0', 'namedVisits-6-0'],
    ],
  },
  startupLogs: {
    summary: '起動という同じ文字列で Log を呼んでも、PlainLogger はそのまま、TaggedLogger は目印を付けて表示します。',
    rows: [
      [
        { id: 'startupLogs-0-0', label: 'plain.Log に渡す', detail: '起動' },
        { id: 'startupLogs-0-1', label: 'tagged.Log に渡す', detail: '起動' },
      ],
      [
        { id: 'startupLogs-1-0', label: '変数の型', detail: 'ILogger' },
        { id: 'startupLogs-1-1', label: '変数の型', detail: 'ILogger' },
      ],
      [
        { id: 'startupLogs-2-0', label: '実体が選ぶ処理', detail: 'PlainLogger.Log' },
        { id: 'startupLogs-2-1', label: '実体が選ぶ処理', detail: 'TaggedLogger.Log' },
      ],
      [
        { id: 'startupLogs-3-0', label: '表示前の文字列', detail: '起動' },
        { id: 'startupLogs-3-1', label: '表示前の文字列', detail: '[tag] 起動' },
      ],
      [
        { id: 'startupLogs-4-0', label: '画面へ', detail: '起動', tone: 'success' },
        { id: 'startupLogs-4-1', label: '画面へ', detail: '[tag] 起動', tone: 'success' },
      ],
    ],
    edges: [
      ['startupLogs-0-0', 'startupLogs-1-0'],
      ['startupLogs-0-1', 'startupLogs-1-1'],
      ['startupLogs-1-0', 'startupLogs-2-0'],
      ['startupLogs-1-1', 'startupLogs-2-1'],
      ['startupLogs-2-0', 'startupLogs-3-0'],
      ['startupLogs-2-1', 'startupLogs-3-1'],
      ['startupLogs-3-0', 'startupLogs-4-0'],
      ['startupLogs-3-1', 'startupLogs-4-1'],
    ],
  },
  warningVisibility: {
    summary: 'PlainLogger の実体に既定の Warn を頼むには ILogger の入り口を使い、クラスの型からはクラスに書いた Log だけを呼べます。',
    rows: [
      [
        { id: 'warningVisibility-0-0', label: '同じ実体', detail: 'PlainLogger', tone: 'reference' },
      ],
      [
        { id: 'warningVisibility-1-0', label: 'ILogger 型から見る', detail: 'Log と Warn' },
        { id: 'warningVisibility-1-1', label: 'PlainLogger 型から見る', detail: 'Log' },
      ],
      [
        { id: 'warningVisibility-2-0', label: 'Warn を頼む試み', detail: '約束のメンバーとして見える' },
        { id: 'warningVisibility-2-1', label: 'Warn を頼む試み', detail: 'クラスには書かれていない' },
      ],
      [
        { id: 'warningVisibility-3-0', label: '使う入り口', detail: 'ILogger の Warn' },
        { id: 'warningVisibility-3-1', label: 'コンパイル時の確認', detail: 'Warn が見つからない', tone: 'warning' },
      ],
      [
        { id: 'warningVisibility-4-0', label: '実行される処理', detail: '既定の Warn → Log', tone: 'success' },
      ],
    ],
    edges: [
      ['warningVisibility-0-0', 'warningVisibility-1-0'],
      ['warningVisibility-0-0', 'warningVisibility-1-1'],
      ['warningVisibility-1-0', 'warningVisibility-2-0'],
      ['warningVisibility-1-1', 'warningVisibility-2-1'],
      ['warningVisibility-2-0', 'warningVisibility-3-0'],
      ['warningVisibility-2-1', 'warningVisibility-3-1'],
      ['warningVisibility-3-0', 'warningVisibility-4-0'],
    ],
  },
  nullComparison: {
    summary: 'Student.CompareTo は相手が null なら点数を読まずに 1 を返し、相手がいるときだけ Score を比較します。',
    rows: [
      [
        { id: 'nullComparison-0-0', label: '比較相手を受け取る', detail: 'Student? other' },
      ],
      [
        { id: 'nullComparison-1-0', label: 'other is null', detail: 'はい' },
        { id: 'nullComparison-1-1', label: 'other is null', detail: 'いいえ' },
      ],
      [
        { id: 'nullComparison-2-0', label: '点数を読む前に戻る', detail: '1', tone: 'value' },
        { id: 'nullComparison-2-1', label: '点数を読み比べる', detail: 'other.Score と Score' },
      ],
      [
        { id: 'nullComparison-3-0', label: '相手の Score を読まない', detail: 'null の相手には届かない' },
        { id: 'nullComparison-3-1', label: '比較結果を返す', detail: '負 ／ 0 ／ 正', tone: 'value' },
      ],
      [
        { id: 'nullComparison-4-0', label: 'Sort に返る意味', detail: '正なら自分が後' },
        { id: 'nullComparison-4-1', label: 'Sort に返る意味', detail: '符号で前後が決まる' },
      ],
    ],
    edges: [
      ['nullComparison-0-0', 'nullComparison-1-0'],
      ['nullComparison-0-0', 'nullComparison-1-1'],
      ['nullComparison-1-0', 'nullComparison-2-0'],
      ['nullComparison-1-1', 'nullComparison-2-1'],
      ['nullComparison-2-0', 'nullComparison-3-0'],
      ['nullComparison-2-1', 'nullComparison-3-1'],
      ['nullComparison-3-0', 'nullComparison-4-0'],
      ['nullComparison-3-1', 'nullComparison-4-1'],
    ],
  },
  listSumTrace: {
    summary: 'リストを渡した Sum は各回の n を total に足し、前の回の合計を次の回へ渡し続けます。',
    rows: [
      [
        { id: 'listSumTrace-0-0', label: 'Sum(list) の開始', detail: 'total = 0' },
      ],
      [
        { id: 'listSumTrace-1-0', label: '1 回目', detail: 'n = 1 ／ 0 + 1 → 1' },
      ],
      [
        { id: 'listSumTrace-2-0', label: '2 回目へ残る値', detail: 'total = 1', tone: 'value' },
      ],
      [
        { id: 'listSumTrace-3-0', label: '2 回目', detail: 'n = 5 ／ 1 + 5 → 6' },
      ],
      [
        { id: 'listSumTrace-4-0', label: '3 回目', detail: 'n = 9 ／ 6 + 9 → 15' },
      ],
      [
        { id: 'listSumTrace-5-0', label: '4 回目', detail: 'n = 2 ／ 15 + 2 → 17' },
      ],
      [
        { id: 'listSumTrace-6-0', label: '取り出す値がなくなる', detail: 'return total' },
      ],
      [
        { id: 'listSumTrace-7-0', label: '呼び出し元で表示', detail: '17', tone: 'success' },
      ],
    ],
    edges: [
      ['listSumTrace-0-0', 'listSumTrace-1-0'],
      ['listSumTrace-1-0', 'listSumTrace-2-0'],
      ['listSumTrace-2-0', 'listSumTrace-3-0'],
      ['listSumTrace-3-0', 'listSumTrace-4-0'],
      ['listSumTrace-4-0', 'listSumTrace-5-0'],
      ['listSumTrace-5-0', 'listSumTrace-6-0'],
      ['listSumTrace-6-0', 'listSumTrace-7-0'],
    ],
  },
  setDedupTrace: {
    summary: 'HashSet に 6 を 2 回指定しても保存される 6 は 1 個なので、Sum で 6 を足す回も 1 回です。',
    rows: [
      [
        { id: 'setDedupTrace-0-0', label: 'set を作るときの指定', detail: '6 → 6 → 7' },
      ],
      [
        { id: 'setDedupTrace-1-0', label: '最初の 6', detail: '保存する' },
        { id: 'setDedupTrace-1-1', label: '2 つ目の 6', detail: '同じ値は増やさない' },
      ],
      [
        { id: 'setDedupTrace-2-0', label: '保存した要素', detail: '6 ／ 7', tone: 'reference' },
      ],
      [
        { id: 'setDedupTrace-3-0', label: 'Sum の最初', detail: 'total = 0' },
      ],
      [
        { id: 'setDedupTrace-4-0', label: '6 を取り出す回', detail: '0 + 6 → 6' },
      ],
      [
        { id: 'setDedupTrace-5-0', label: '7 を取り出す回', detail: '6 + 7 → 13' },
      ],
      [
        { id: 'setDedupTrace-6-0', label: '返す合計', detail: '13', tone: 'success' },
      ],
    ],
    edges: [
      ['setDedupTrace-0-0', 'setDedupTrace-1-0'],
      ['setDedupTrace-0-0', 'setDedupTrace-1-1'],
      ['setDedupTrace-1-0', 'setDedupTrace-2-0'],
      ['setDedupTrace-1-1', 'setDedupTrace-2-0'],
      ['setDedupTrace-2-0', 'setDedupTrace-3-0'],
      ['setDedupTrace-3-0', 'setDedupTrace-4-0'],
      ['setDedupTrace-4-0', 'setDedupTrace-5-0'],
      ['setDedupTrace-5-0', 'setDedupTrace-6-0'],
    ],
  },
} satisfies Record<string, ConceptDiagram>;

export const genericsDiagrams = {
  boxSafety: {
    summary: '42 を object の箱から文字列として取り出す間違いは実行時に分かり、Box<int> では同じ間違いを実行前に止められます。',
    rows: [
      [
        { id: 'boxSafety-0-0', label: 'objectBox に入れる', detail: '整数 42', tone: 'value' },
        { id: 'boxSafety-0-1', label: 'intBox に入れる', detail: '整数 42', tone: 'value' },
      ],
      [
        { id: 'boxSafety-1-0', label: 'Value の型', detail: 'object' },
        { id: 'boxSafety-1-1', label: 'Value の型', detail: 'int' },
      ],
      [
        { id: 'boxSafety-2-0', label: 'int として読む', detail: '(int) の指定 → 42' },
        { id: 'boxSafety-2-1', label: 'int として読む', detail: 'そのまま → 42' },
      ],
      [
        { id: 'boxSafety-3-0', label: 'string として読む試み', detail: 'コンパイルは通る' },
        { id: 'boxSafety-3-1', label: 'string として読む試み', detail: 'コンパイルでエラー', tone: 'warning' },
      ],
      [
        { id: 'boxSafety-4-0', label: '間違いが分かる時点', detail: '実行時に型が合わない', tone: 'warning' },
        { id: 'boxSafety-4-1', label: '間違いが分かる時点', detail: '実行前に止まる', tone: 'success' },
      ],
    ],
    edges: [
      ['boxSafety-0-0', 'boxSafety-1-0'],
      ['boxSafety-0-1', 'boxSafety-1-1'],
      ['boxSafety-1-0', 'boxSafety-2-0'],
      ['boxSafety-1-1', 'boxSafety-2-1'],
      ['boxSafety-2-0', 'boxSafety-3-0'],
      ['boxSafety-2-1', 'boxSafety-3-1'],
      ['boxSafety-3-0', 'boxSafety-4-0'],
      ['boxSafety-3-1', 'boxSafety-4-1'],
    ],
  },
  pairValues: {
    summary: 'Pair<string, int> は First に文字列、Second に整数を持ち、花子と 20 が別々の場所から同じ表示へ届きます。',
    rows: [
      [
        { id: 'pairValues-0-0', label: '型を 2 か所に指定', detail: 'Pair<string, int>' },
      ],
      [
        { id: 'pairValues-1-0', label: 'TFirst に指定', detail: 'string' },
        { id: 'pairValues-1-1', label: 'TSecond に指定', detail: 'int' },
      ],
      [
        { id: 'pairValues-2-0', label: 'first に渡す', detail: '花子' },
        { id: 'pairValues-2-1', label: 'second に渡す', detail: '20' },
      ],
      [
        { id: 'pairValues-3-0', label: 'age.First に保存', detail: '花子', tone: 'value' },
        { id: 'pairValues-3-1', label: 'age.Second に保存', detail: '20', tone: 'value' },
      ],
      [
        { id: 'pairValues-4-0', label: '2 つを使って表示', detail: '花子 は 20 歳', tone: 'success' },
      ],
    ],
    edges: [
      ['pairValues-0-0', 'pairValues-1-0'],
      ['pairValues-0-0', 'pairValues-1-1'],
      ['pairValues-1-0', 'pairValues-2-0'],
      ['pairValues-1-1', 'pairValues-2-1'],
      ['pairValues-2-0', 'pairValues-3-0'],
      ['pairValues-2-1', 'pairValues-3-1'],
      ['pairValues-3-0', 'pairValues-4-0'],
      ['pairValues-3-1', 'pairValues-4-0'],
    ],
  },
  nestedBox: {
    summary: 'Box<List<int>> の Value は整数 1 個ではなくリスト全体で、そのリストの Count を読むと 3 が返ります。',
    rows: [
      [
        { id: 'nestedBox-0-0', label: '箱の型を決める', detail: 'Box<List<int>>' },
      ],
      [
        { id: 'nestedBox-1-0', label: 'T に当てはまる型', detail: 'List<int>' },
      ],
      [
        { id: 'nestedBox-2-0', label: 'Value が指すリスト', detail: '1 ／ 2 ／ 3', tone: 'reference' },
      ],
      [
        { id: 'nestedBox-3-0', label: 'listBox.Value.Count', detail: 'リストの要素数を読む' },
      ],
      [
        { id: 'nestedBox-4-0', label: '画面へ', detail: '3', tone: 'success' },
      ],
    ],
    edges: [
      ['nestedBox-0-0', 'nestedBox-1-0'],
      ['nestedBox-1-0', 'nestedBox-2-0'],
      ['nestedBox-2-0', 'nestedBox-3-0'],
      ['nestedBox-3-0', 'nestedBox-4-0'],
    ],
  },
  swapValues: {
    summary: 'Swap の一時置き場 temp に左の値を残すことで、右から左へ写したあとにも元の左の値を右へ戻せます。',
    rows: [
      [
        { id: 'swapValues-0-0', label: '整数で呼ぶ前', detail: 'a = 1 ／ b = 2' },
        { id: 'swapValues-0-1', label: '文字列で呼ぶ前', detail: 'x = 左 ／ y = 右' },
      ],
      [
        { id: 'swapValues-1-0', label: '引数から決まる T', detail: 'int' },
        { id: 'swapValues-1-1', label: '引数から決まる T', detail: 'string' },
      ],
      [
        { id: 'swapValues-2-0', label: 'temp に左を残す', detail: 'temp = 1' },
        { id: 'swapValues-2-1', label: 'temp に左を残す', detail: 'temp = 左' },
      ],
      [
        { id: 'swapValues-3-0', label: '右を左へ写す', detail: 'a = 2 ／ b = 2' },
        { id: 'swapValues-3-1', label: '右を左へ写す', detail: 'x = 右 ／ y = 右' },
      ],
      [
        { id: 'swapValues-4-0', label: 'temp を右へ写す', detail: 'a = 2 ／ b = 1', tone: 'value' },
        { id: 'swapValues-4-1', label: 'temp を右へ写す', detail: 'x = 右 ／ y = 左', tone: 'value' },
      ],
      [
        { id: 'swapValues-5-0', label: '呼び出し後の表示', detail: '2 1', tone: 'success' },
        { id: 'swapValues-5-1', label: '呼び出し後の表示', detail: '右 左', tone: 'success' },
      ],
    ],
    edges: [
      ['swapValues-0-0', 'swapValues-1-0'],
      ['swapValues-0-1', 'swapValues-1-1'],
      ['swapValues-1-0', 'swapValues-2-0'],
      ['swapValues-1-1', 'swapValues-2-1'],
      ['swapValues-2-0', 'swapValues-3-0'],
      ['swapValues-2-1', 'swapValues-3-1'],
      ['swapValues-3-0', 'swapValues-4-0'],
      ['swapValues-3-1', 'swapValues-4-1'],
      ['swapValues-4-0', 'swapValues-5-0'],
      ['swapValues-4-1', 'swapValues-5-1'],
    ],
  },
  lastValues: {
    summary: 'Last は受け取る値の型が違っても、同じ末尾の取り出し方で 30、い、2.5 を返します。',
    rows: [
      [
        { id: 'lastValues-0-0', label: '整数を渡す', detail: '10 ／ 20 ／ 30' },
        { id: 'lastValues-0-1', label: '文字列を渡す', detail: 'あ ／ い' },
        { id: 'lastValues-0-2', label: 'double を明示', detail: '1.5 ／ 2.5' },
      ],
      [
        { id: 'lastValues-1-0', label: '決まる T', detail: 'int' },
        { id: 'lastValues-1-1', label: '決まる T', detail: 'string' },
        { id: 'lastValues-1-2', label: '指定した T', detail: 'double' },
      ],
      [
        { id: 'lastValues-2-0', label: '受け取った items', detail: '10 ／ 20 ／ 30' },
        { id: 'lastValues-2-1', label: '受け取った items', detail: 'あ ／ い' },
        { id: 'lastValues-2-2', label: '受け取った items', detail: '1.5 ／ 2.5' },
      ],
      [
        { id: 'lastValues-3-0', label: 'items[^1] を読む', detail: '末尾の 30' },
        { id: 'lastValues-3-1', label: 'items[^1] を読む', detail: '末尾の い' },
        { id: 'lastValues-3-2', label: 'items[^1] を読む', detail: '末尾の 2.5' },
      ],
      [
        { id: 'lastValues-4-0', label: '戻り値', detail: '30', tone: 'success' },
        { id: 'lastValues-4-1', label: '戻り値', detail: 'い', tone: 'success' },
        { id: 'lastValues-4-2', label: '戻り値', detail: '2.5', tone: 'success' },
      ],
    ],
    edges: [
      ['lastValues-0-0', 'lastValues-1-0'],
      ['lastValues-0-1', 'lastValues-1-1'],
      ['lastValues-0-2', 'lastValues-1-2'],
      ['lastValues-1-0', 'lastValues-2-0'],
      ['lastValues-1-1', 'lastValues-2-1'],
      ['lastValues-1-2', 'lastValues-2-2'],
      ['lastValues-2-0', 'lastValues-3-0'],
      ['lastValues-2-1', 'lastValues-3-1'],
      ['lastValues-2-2', 'lastValues-3-2'],
      ['lastValues-3-0', 'lastValues-4-0'],
      ['lastValues-3-1', 'lastValues-4-1'],
      ['lastValues-3-2', 'lastValues-4-2'],
    ],
  },
  largerValues: {
    summary: 'Larger の制約は CompareTo を使えることを保証し、その比較結果から 3 と 8 では 8、apple と banana では banana を返します。',
    rows: [
      [
        { id: 'largerValues-0-0', label: 'Larger に渡す', detail: '3 ／ 8' },
        { id: 'largerValues-0-1', label: 'Larger に渡す', detail: 'apple ／ banana' },
      ],
      [
        { id: 'largerValues-1-0', label: '満たす約束', detail: 'IComparable<int>' },
        { id: 'largerValues-1-1', label: '満たす約束', detail: 'IComparable<string>' },
      ],
      [
        { id: 'largerValues-2-0', label: 'a.CompareTo(b)', detail: '3 は 8 より前 → 負' },
        { id: 'largerValues-2-1', label: 'a.CompareTo(b)', detail: 'apple は banana より前 → 負' },
      ],
      [
        { id: 'largerValues-3-0', label: '0 以上か調べる', detail: 'いいえ → b を選ぶ' },
        { id: 'largerValues-3-1', label: '0 以上か調べる', detail: 'いいえ → b を選ぶ' },
      ],
      [
        { id: 'largerValues-4-0', label: '返る値', detail: '8', tone: 'success' },
        { id: 'largerValues-4-1', label: '返る値', detail: 'banana', tone: 'success' },
      ],
    ],
    edges: [
      ['largerValues-0-0', 'largerValues-1-0'],
      ['largerValues-0-1', 'largerValues-1-1'],
      ['largerValues-1-0', 'largerValues-2-0'],
      ['largerValues-1-1', 'largerValues-2-1'],
      ['largerValues-2-0', 'largerValues-3-0'],
      ['largerValues-2-1', 'largerValues-3-1'],
      ['largerValues-3-0', 'largerValues-4-0'],
      ['largerValues-3-1', 'largerValues-4-1'],
    ],
  },
  createTwoValues: {
    summary: 'CreateTwo<List<int>> は new() の約束を使って空のリストを 2 つ別々に作り、その 2 つを入れたリストを返します。',
    rows: [
      [
        { id: 'createTwoValues-0-0', label: '型を明示して呼ぶ', detail: 'CreateTwo<List<int>>()' },
      ],
      [
        { id: 'createTwoValues-1-0', label: 'T と作るための約束', detail: 'List<int> ／ new()' },
      ],
      [
        { id: 'createTwoValues-2-0', label: '1 回目の new T()', detail: '空の List<int>', tone: 'reference' },
        { id: 'createTwoValues-2-1', label: '2 回目の new T()', detail: '別の空の List<int>', tone: 'reference' },
      ],
      [
        { id: 'createTwoValues-3-0', label: '返す List<T> に入る', detail: '2 つのリスト' },
      ],
      [
        { id: 'createTwoValues-4-0', label: '返ったリストの Count', detail: '2', tone: 'success' },
      ],
    ],
    edges: [
      ['createTwoValues-0-0', 'createTwoValues-1-0'],
      ['createTwoValues-1-0', 'createTwoValues-2-0'],
      ['createTwoValues-1-0', 'createTwoValues-2-1'],
      ['createTwoValues-2-0', 'createTwoValues-3-0'],
      ['createTwoValues-2-1', 'createTwoValues-3-0'],
      ['createTwoValues-3-0', 'createTwoValues-4-0'],
    ],
  },
  libraryValues: {
    summary: '標準ライブラリでは型を決めた入れ物に値が入り、Array.Sort は配列の型から並べ方を選んで先頭を変えます。',
    rows: [
      [
        { id: 'libraryValues-0-0', label: '整数の配列', detail: '4 ／ 9 ／ 2' },
        { id: 'libraryValues-0-1', label: '文字列の配列', detail: 'B ／ A ／ C' },
      ],
      [
        { id: 'libraryValues-1-0', label: 'Array.Sort の T', detail: 'int' },
        { id: 'libraryValues-1-1', label: 'Array.Sort の T', detail: 'string' },
      ],
      [
        { id: 'libraryValues-2-0', label: '並べ替えた配列', detail: '2 ／ 4 ／ 9', tone: 'value' },
        { id: 'libraryValues-2-1', label: '並べ替えた配列', detail: 'A ／ B ／ C', tone: 'value' },
      ],
      [
        { id: 'libraryValues-3-0', label: '添字 0 を読む', detail: 'numbers[0]' },
        { id: 'libraryValues-3-1', label: '添字 0 を読む', detail: 'labels[0]' },
      ],
      [
        { id: 'libraryValues-4-0', label: '画面へ', detail: '2', tone: 'success' },
        { id: 'libraryValues-4-1', label: '画面へ', detail: 'A', tone: 'success' },
      ],
    ],
    edges: [
      ['libraryValues-0-0', 'libraryValues-1-0'],
      ['libraryValues-0-1', 'libraryValues-1-1'],
      ['libraryValues-1-0', 'libraryValues-2-0'],
      ['libraryValues-1-1', 'libraryValues-2-1'],
      ['libraryValues-2-0', 'libraryValues-3-0'],
      ['libraryValues-2-1', 'libraryValues-3-1'],
      ['libraryValues-3-0', 'libraryValues-4-0'],
      ['libraryValues-3-1', 'libraryValues-4-1'],
    ],
  },
  boxExercise: {
    summary: '箱の演習では T を決めると受け取る値と保存する Value の型がそろい、同じ Show で 5 と abc を囲んで返せます。',
    rows: [
      [
        { id: 'boxExercise-0-0', label: '作る箱', detail: 'Box<int>' },
        { id: 'boxExercise-0-1', label: '作る箱', detail: 'Box<string>' },
      ],
      [
        { id: 'boxExercise-1-0', label: '渡した値', detail: '5' },
        { id: 'boxExercise-1-1', label: '渡した値', detail: 'abc' },
      ],
      [
        { id: 'boxExercise-2-0', label: 'Value に保存', detail: 'int の 5', tone: 'value' },
        { id: 'boxExercise-2-1', label: 'Value に保存', detail: 'string の abc', tone: 'value' },
      ],
      [
        { id: 'boxExercise-3-0', label: '同じ Show の処理', detail: '[ と ] で Value を囲む' },
        { id: 'boxExercise-3-1', label: '同じ Show の処理', detail: '[ と ] で Value を囲む' },
      ],
      [
        { id: 'boxExercise-4-0', label: '返って表示', detail: '[5]', tone: 'success' },
        { id: 'boxExercise-4-1', label: '返って表示', detail: '[abc]', tone: 'success' },
      ],
    ],
    edges: [
      ['boxExercise-0-0', 'boxExercise-1-0'],
      ['boxExercise-0-1', 'boxExercise-1-1'],
      ['boxExercise-1-0', 'boxExercise-2-0'],
      ['boxExercise-1-1', 'boxExercise-2-1'],
      ['boxExercise-2-0', 'boxExercise-3-0'],
      ['boxExercise-2-1', 'boxExercise-3-1'],
      ['boxExercise-3-0', 'boxExercise-4-0'],
      ['boxExercise-3-1', 'boxExercise-4-1'],
    ],
  },
  firstExercise: {
    summary: 'FirstOr の演習では型が同じでも空かどうかで戻る場所が変わり、要素があると先頭、空なら代わりの値を返します。',
    rows: [
      [
        { id: 'firstExercise-0-0', label: '整数のリスト', detail: '7 ／ 2 ／ 3' },
        { id: 'firstExercise-0-1', label: '整数のリスト', detail: '空' },
      ],
      [
        { id: 'firstExercise-1-0', label: '代わりの値', detail: '-1' },
        { id: 'firstExercise-1-1', label: '代わりの値', detail: '-1' },
      ],
      [
        { id: 'firstExercise-2-0', label: 'Count > 0', detail: '3 > 0 → はい' },
        { id: 'firstExercise-2-1', label: 'Count > 0', detail: '0 > 0 → いいえ' },
      ],
      [
        { id: 'firstExercise-3-0', label: '選ぶ場所', detail: 'list[0]' },
        { id: 'firstExercise-3-1', label: '選ぶ場所', detail: 'fallback' },
      ],
      [
        { id: 'firstExercise-4-0', label: '返る値', detail: '7', tone: 'success' },
        { id: 'firstExercise-4-1', label: '返る値', detail: '-1', tone: 'success' },
      ],
      [
        { id: 'firstExercise-5-0', label: '同じ処理を文字列で', detail: 'x ／ y → x' },
        { id: 'firstExercise-5-1', label: '同じ処理を文字列で', detail: '空 → なし' },
      ],
    ],
    edges: [
      ['firstExercise-0-0', 'firstExercise-1-0'],
      ['firstExercise-0-1', 'firstExercise-1-1'],
      ['firstExercise-1-0', 'firstExercise-2-0'],
      ['firstExercise-1-1', 'firstExercise-2-1'],
      ['firstExercise-2-0', 'firstExercise-3-0'],
      ['firstExercise-2-1', 'firstExercise-3-1'],
      ['firstExercise-3-0', 'firstExercise-4-0'],
      ['firstExercise-3-1', 'firstExercise-4-1'],
    ],
  },
  smallerExercise: {
    summary: 'Smaller の演習ではそれぞれの型の CompareTo の符号を調べ、0 以下なら左、正なら右の値を返します。',
    rows: [
      [
        { id: 'smallerExercise-0-0', label: '比べる値', detail: '7 ／ 3' },
        { id: 'smallerExercise-0-1', label: '比べる値', detail: 'pear ／ apple' },
        { id: 'smallerExercise-0-2', label: '比べる値', detail: '2.5 ／ 4.5' },
      ],
      [
        { id: 'smallerExercise-1-0', label: '決まる T', detail: 'int' },
        { id: 'smallerExercise-1-1', label: '決まる T', detail: 'string' },
        { id: 'smallerExercise-1-2', label: '決まる T', detail: 'double' },
      ],
      [
        { id: 'smallerExercise-2-0', label: 'a.CompareTo(b)', detail: '正' },
        { id: 'smallerExercise-2-1', label: 'a.CompareTo(b)', detail: '正' },
        { id: 'smallerExercise-2-2', label: 'a.CompareTo(b)', detail: '負' },
      ],
      [
        { id: 'smallerExercise-3-0', label: '0 以下なら左', detail: 'いいえ → b' },
        { id: 'smallerExercise-3-1', label: '0 以下なら左', detail: 'いいえ → b' },
        { id: 'smallerExercise-3-2', label: '0 以下なら左', detail: 'はい → a' },
      ],
      [
        { id: 'smallerExercise-4-0', label: '返る値', detail: '3', tone: 'success' },
        { id: 'smallerExercise-4-1', label: '返る値', detail: 'apple', tone: 'success' },
        { id: 'smallerExercise-4-2', label: '返る値', detail: '2.5', tone: 'success' },
      ],
    ],
    edges: [
      ['smallerExercise-0-0', 'smallerExercise-1-0'],
      ['smallerExercise-0-1', 'smallerExercise-1-1'],
      ['smallerExercise-0-2', 'smallerExercise-1-2'],
      ['smallerExercise-1-0', 'smallerExercise-2-0'],
      ['smallerExercise-1-1', 'smallerExercise-2-1'],
      ['smallerExercise-1-2', 'smallerExercise-2-2'],
      ['smallerExercise-2-0', 'smallerExercise-3-0'],
      ['smallerExercise-2-1', 'smallerExercise-3-1'],
      ['smallerExercise-2-2', 'smallerExercise-3-2'],
      ['smallerExercise-3-0', 'smallerExercise-4-0'],
      ['smallerExercise-3-1', 'smallerExercise-4-1'],
      ['smallerExercise-3-2', 'smallerExercise-4-2'],
    ],
  },
  describeTypes: {
    summary: 'Describe は Value と一緒に T の名前も読み、同じ処理から Int32 の 10 と String のこんにちはを別々に表示します。',
    rows: [
      [
        { id: 'describeTypes-0-0', label: 'number の型', detail: 'Box<int>' },
        { id: 'describeTypes-0-1', label: 'text の型', detail: 'Box<string>' },
      ],
      [
        { id: 'describeTypes-1-0', label: 'typeof(T).Name', detail: 'Int32' },
        { id: 'describeTypes-1-1', label: 'typeof(T).Name', detail: 'String' },
      ],
      [
        { id: 'describeTypes-2-0', label: 'Value から読む', detail: '10', tone: 'value' },
        { id: 'describeTypes-2-1', label: 'Value から読む', detail: 'こんにちは', tone: 'value' },
      ],
      [
        { id: 'describeTypes-3-0', label: '名前と値をつなぐ', detail: 'Int32 と 10' },
        { id: 'describeTypes-3-1', label: '名前と値をつなぐ', detail: 'String と こんにちは' },
      ],
      [
        { id: 'describeTypes-4-0', label: 'Describe が返す', detail: 'Int32: 10', tone: 'success' },
        { id: 'describeTypes-4-1', label: 'Describe が返す', detail: 'String: こんにちは', tone: 'success' },
      ],
    ],
    edges: [
      ['describeTypes-0-0', 'describeTypes-1-0'],
      ['describeTypes-0-1', 'describeTypes-1-1'],
      ['describeTypes-1-0', 'describeTypes-2-0'],
      ['describeTypes-1-1', 'describeTypes-2-1'],
      ['describeTypes-2-0', 'describeTypes-3-0'],
      ['describeTypes-2-1', 'describeTypes-3-1'],
      ['describeTypes-3-0', 'describeTypes-4-0'],
      ['describeTypes-3-1', 'describeTypes-4-1'],
    ],
  },
  libraryContainers: {
    summary: '名前のリストは追加で要素数が増え、在庫の辞書は文字列のキーから対応する整数を取り出します。',
    rows: [
      [
        { id: 'libraryContainers-0-0', label: 'names に保存', detail: '花子 ／ 太郎' },
        { id: 'libraryContainers-0-1', label: 'stock に保存', detail: 'りんご → 3\nみかん → 5' },
      ],
      [
        { id: 'libraryContainers-1-0', label: '行う操作', detail: 'Add("次郎")' },
        { id: 'libraryContainers-1-1', label: '行う操作', detail: 'stock["みかん"]' },
      ],
      [
        { id: 'libraryContainers-2-0', label: '操作が使う型', detail: 'string の次郎を追加' },
        { id: 'libraryContainers-2-1', label: '操作が使う型', detail: 'string のキーで探す' },
      ],
      [
        { id: 'libraryContainers-3-0', label: '操作の後', detail: '花子 ／ 太郎 ／ 次郎' },
        { id: 'libraryContainers-3-1', label: '取り出す値の型', detail: 'int の 5', tone: 'value' },
      ],
      [
        { id: 'libraryContainers-4-0', label: '画面へ', detail: 'Count → 3', tone: 'success' },
        { id: 'libraryContainers-4-1', label: '画面へ', detail: '5', tone: 'success' },
      ],
    ],
    edges: [
      ['libraryContainers-0-0', 'libraryContainers-1-0'],
      ['libraryContainers-0-1', 'libraryContainers-1-1'],
      ['libraryContainers-1-0', 'libraryContainers-2-0'],
      ['libraryContainers-1-1', 'libraryContainers-2-1'],
      ['libraryContainers-2-0', 'libraryContainers-3-0'],
      ['libraryContainers-2-1', 'libraryContainers-3-1'],
      ['libraryContainers-3-0', 'libraryContainers-4-0'],
      ['libraryContainers-3-1', 'libraryContainers-4-1'],
    ],
  },
  targetTypeNew: {
    summary: 'new(10) は左側の Box<int> から作る型が決まり、型名を両側から省略すると Box<T> の T は決まりません。',
    rows: [
      [
        { id: 'targetTypeNew-0-0', label: '左側に型がある', detail: 'Box<int> number' },
        { id: 'targetTypeNew-0-1', label: '型名を省いた試み', detail: 'new Box(10)' },
      ],
      [
        { id: 'targetTypeNew-1-0', label: '右側で作る指定', detail: 'new(10)' },
        { id: 'targetTypeNew-1-1', label: '右側で探す型', detail: '型引数のない Box' },
      ],
      [
        { id: 'targetTypeNew-2-0', label: 'コンパイラが使う手がかり', detail: '左側の Box<int>' },
        { id: 'targetTypeNew-2-1', label: '見つかる型', detail: '定義したのは Box<T>' },
      ],
      [
        { id: 'targetTypeNew-3-0', label: '実際に作る型', detail: 'Box<int>' },
        { id: 'targetTypeNew-3-1', label: '実行前の結果', detail: '型が合わずエラー', tone: 'warning' },
      ],
      [
        { id: 'targetTypeNew-4-0', label: 'Value に入る型と値', detail: 'int の 10', tone: 'success' },
      ],
    ],
    edges: [
      ['targetTypeNew-0-0', 'targetTypeNew-1-0'],
      ['targetTypeNew-0-1', 'targetTypeNew-1-1'],
      ['targetTypeNew-1-0', 'targetTypeNew-2-0'],
      ['targetTypeNew-1-1', 'targetTypeNew-2-1'],
      ['targetTypeNew-2-0', 'targetTypeNew-3-0'],
      ['targetTypeNew-2-1', 'targetTypeNew-3-1'],
      ['targetTypeNew-3-0', 'targetTypeNew-4-0'],
    ],
  },
  methodTypeSources: {
    summary: '型を省略した Last は渡すリストから型を決め、CreateTwo は引数に手がかりがないため呼ぶ側で List<int> を指定します。',
    rows: [
      [
        { id: 'methodTypeSources-0-0', label: 'Last に渡すもの', detail: '10 ／ 20 ／ 30' },
        { id: 'methodTypeSources-0-1', label: 'CreateTwo に渡すもの', detail: '引数なし' },
      ],
      [
        { id: 'methodTypeSources-1-0', label: '型の手がかり', detail: 'リストの要素は int' },
        { id: 'methodTypeSources-1-1', label: '引数に型の手がかり', detail: 'なし' },
      ],
      [
        { id: 'methodTypeSources-2-0', label: 'T の決め方', detail: '引数から int と判断' },
        { id: 'methodTypeSources-2-1', label: 'T の決め方', detail: '呼び出しに List<int> を書く' },
      ],
      [
        { id: 'methodTypeSources-3-0', label: '決まった T', detail: 'int' },
        { id: 'methodTypeSources-3-1', label: '決まった T', detail: 'List<int>' },
      ],
      [
        { id: 'methodTypeSources-4-0', label: '返ってくるもの', detail: '末尾の 30', tone: 'success' },
        { id: 'methodTypeSources-4-1', label: '返ってくるもの', detail: '空のリストが 2 個', tone: 'success' },
      ],
    ],
    edges: [
      ['methodTypeSources-0-0', 'methodTypeSources-1-0'],
      ['methodTypeSources-0-1', 'methodTypeSources-1-1'],
      ['methodTypeSources-1-0', 'methodTypeSources-2-0'],
      ['methodTypeSources-1-1', 'methodTypeSources-2-1'],
      ['methodTypeSources-2-0', 'methodTypeSources-3-0'],
      ['methodTypeSources-2-1', 'methodTypeSources-3-1'],
      ['methodTypeSources-3-0', 'methodTypeSources-4-0'],
      ['methodTypeSources-3-1', 'methodTypeSources-4-1'],
    ],
  },
} satisfies Record<string, ConceptDiagram>;

export const propertiesDiagrams = {
  bankBalance: {
    summary: '口座の操作を通すと、入金後の 1000 円から 300 円だけを引き、残高を超える 5000 円の引き出しでは保存した 700 円が変わりません。',
    rows: [
      [
        { id: 'bankBalance-0-0', label: '作った直後', detail: 'balance = 0', tone: 'value' },
      ],
      [
        { id: 'bankBalance-1-0', label: 'Deposit(1000)', detail: '正の金額 → 0 + 1000' },
      ],
      [
        { id: 'bankBalance-2-0', label: '中に保存', detail: 'balance = 1000', tone: 'value' },
      ],
      [
        { id: 'bankBalance-3-0', label: 'Withdraw(300)', detail: '300 ≤ 1000 → 1000 − 300' },
      ],
      [
        { id: 'bankBalance-4-0', label: '中に保存', detail: 'balance = 700', tone: 'value' },
      ],
      [
        { id: 'bankBalance-5-0', label: 'Withdraw(5000)', detail: '5000 > 700 → 引き出せません', tone: 'warning' },
      ],
      [
        { id: 'bankBalance-6-0', label: 'GetBalance() で読む', detail: '残高: 700円', tone: 'success' },
      ],
    ],
    edges: [
      ['bankBalance-0-0', 'bankBalance-1-0'],
      ['bankBalance-1-0', 'bankBalance-2-0'],
      ['bankBalance-2-0', 'bankBalance-3-0'],
      ['bankBalance-3-0', 'bankBalance-4-0'],
      ['bankBalance-4-0', 'bankBalance-5-0'],
      ['bankBalance-5-0', 'bankBalance-6-0'],
    ],
  },
  memberSettings: {
    summary: 'Member は作成時に名前とレベルをそろえ、その後の Visits だけを増やして、保存した値を Show で読みます。',
    rows: [
      [
        { id: 'memberSettings-0-0', label: '作成時の指定', detail: 'Name = Sato ／ Level = 3' },
      ],
      [
        { id: 'memberSettings-1-0', label: 'init で保存', detail: 'Name: Sato\nLevel: 3', tone: 'reference' },
        { id: 'memberSettings-1-1', label: '初めからの値', detail: 'Visits: 0\nId: 100', tone: 'reference' },
      ],
      [
        { id: 'memberSettings-2-0', label: '作成完了', detail: '名前・レベルは設定済み' },
        { id: 'memberSettings-2-1', label: '1 回目の Visits++', detail: '0 → 1', tone: 'value' },
      ],
      [
        { id: 'memberSettings-3-0', label: '作成後も同じ', detail: 'Sato ／ 3 ／ ID 100' },
        { id: 'memberSettings-3-1', label: '2 回目の Visits++', detail: '1 → 2', tone: 'value' },
      ],
      [
        { id: 'memberSettings-4-0', label: 'Show が読む値', detail: 'Sato (Lv3) 来店 2 回 ID=100', tone: 'success' },
      ],
    ],
    edges: [
      ['memberSettings-0-0', 'memberSettings-1-0'],
      ['memberSettings-0-0', 'memberSettings-1-1'],
      ['memberSettings-1-0', 'memberSettings-2-0'],
      ['memberSettings-1-1', 'memberSettings-2-1'],
      ['memberSettings-2-0', 'memberSettings-3-0'],
      ['memberSettings-2-1', 'memberSettings-3-1'],
      ['memberSettings-3-0', 'memberSettings-4-0'],
      ['memberSettings-3-1', 'memberSettings-4-0'],
    ],
  },
  memberBoundaries: {
    summary: 'Member の代入には作成前の必須確認、作成時だけの Level、クラス内だけの Id という別々の境界があります。',
    rows: [
      [
        { id: 'memberBoundaries-0-0', label: '作る前に確認', detail: 'Name を指定した？' },
      ],
      [
        { id: 'memberBoundaries-1-0', label: '指定あり', detail: 'Name = Sato' },
        { id: 'memberBoundaries-1-1', label: '指定なし', detail: 'new Member { }' },
      ],
      [
        { id: 'memberBoundaries-2-0', label: '作成できる', detail: 'Level = 3 も設定' },
        { id: 'memberBoundaries-2-1', label: '作成前にエラー', detail: 'CS9035', tone: 'warning' },
      ],
      [
        { id: 'memberBoundaries-3-0', label: '作成後の代入を試すと', detail: 'Level = 4 → CS8852', tone: 'warning' },
        { id: 'memberBoundaries-3-1', label: '外から代入を試すと', detail: 'Id = 5 → private set の外', tone: 'warning' },
      ],
      [
        { id: 'memberBoundaries-4-0', label: '保存した Level', detail: '3 のまま', tone: 'value' },
        { id: 'memberBoundaries-4-1', label: '保存した Id', detail: '100 のまま', tone: 'value' },
      ],
    ],
    edges: [
      ['memberBoundaries-0-0', 'memberBoundaries-1-0'],
      ['memberBoundaries-0-0', 'memberBoundaries-1-1'],
      ['memberBoundaries-1-0', 'memberBoundaries-2-0'],
      ['memberBoundaries-1-1', 'memberBoundaries-2-1'],
      ['memberBoundaries-2-0', 'memberBoundaries-3-0'],
      ['memberBoundaries-2-0', 'memberBoundaries-3-1'],
      ['memberBoundaries-3-0', 'memberBoundaries-4-0'],
      ['memberBoundaries-3-1', 'memberBoundaries-4-1'],
    ],
  },
  gaugeValues: {
    summary: 'Gauge.Level は入れた値をそのまま拒むのではなく 0 から 100 に収めて保存するため、250 は 100、-4 は 0 として読めます。',
    rows: [
      [
        { id: 'gaugeValues-0-0', label: '1 回目の代入', detail: '70' },
        { id: 'gaugeValues-0-1', label: '2 回目の代入', detail: '250' },
        { id: 'gaugeValues-0-2', label: '3 回目の代入', detail: '-4' },
      ],
      [
        { id: 'gaugeValues-1-0', label: 'set が受け取る value', detail: '70' },
        { id: 'gaugeValues-1-1', label: 'set が受け取る value', detail: '250' },
        { id: 'gaugeValues-1-2', label: 'set が受け取る value', detail: '-4' },
      ],
      [
        { id: 'gaugeValues-2-0', label: 'Math.Clamp の結果', detail: '範囲内 → 70' },
        { id: 'gaugeValues-2-1', label: 'Math.Clamp の結果', detail: '上限へ → 100' },
        { id: 'gaugeValues-2-2', label: 'Math.Clamp の結果', detail: '下限へ → 0' },
      ],
      [
        { id: 'gaugeValues-3-0', label: 'field へ保存', detail: '70', tone: 'value' },
        { id: 'gaugeValues-3-1', label: 'field へ保存', detail: '100', tone: 'value' },
        { id: 'gaugeValues-3-2', label: 'field へ保存', detail: '0', tone: 'value' },
      ],
      [
        { id: 'gaugeValues-4-0', label: 'get で読み取る', detail: '70', tone: 'success' },
        { id: 'gaugeValues-4-1', label: 'get で読み取る', detail: '100', tone: 'success' },
        { id: 'gaugeValues-4-2', label: 'get で読み取る', detail: '0', tone: 'success' },
      ],
    ],
    edges: [
      ['gaugeValues-0-0', 'gaugeValues-1-0'],
      ['gaugeValues-0-1', 'gaugeValues-1-1'],
      ['gaugeValues-0-2', 'gaugeValues-1-2'],
      ['gaugeValues-1-0', 'gaugeValues-2-0'],
      ['gaugeValues-1-1', 'gaugeValues-2-1'],
      ['gaugeValues-1-2', 'gaugeValues-2-2'],
      ['gaugeValues-2-0', 'gaugeValues-3-0'],
      ['gaugeValues-2-1', 'gaugeValues-3-1'],
      ['gaugeValues-2-2', 'gaugeValues-3-2'],
      ['gaugeValues-3-0', 'gaugeValues-4-0'],
      ['gaugeValues-3-1', 'gaugeValues-4-1'],
      ['gaugeValues-3-2', 'gaugeValues-4-2'],
    ],
  },
  trimmedLabel: {
    summary: 'Label.Text では代入を受け取った時点で前後の空白を取り、保存した hello を後から読みます。',
    rows: [
      [
        { id: 'trimmedLabel-0-0', label: '初期化子で渡す', detail: '"  hello  "' },
      ],
      [
        { id: 'trimmedLabel-1-0', label: 'set が受け取る value', detail: '両端に空白がある文字列' },
      ],
      [
        { id: 'trimmedLabel-2-0', label: 'value.Trim()', detail: '両端の空白を取り除く' },
      ],
      [
        { id: 'trimmedLabel-3-0', label: 'field に保存', detail: 'hello', tone: 'value' },
      ],
      [
        { id: 'trimmedLabel-4-0', label: 'get が返す', detail: 'hello' },
      ],
      [
        { id: 'trimmedLabel-5-0', label: '角かっこを付けて表示', detail: '[hello]', tone: 'success' },
      ],
    ],
    edges: [
      ['trimmedLabel-0-0', 'trimmedLabel-1-0'],
      ['trimmedLabel-1-0', 'trimmedLabel-2-0'],
      ['trimmedLabel-2-0', 'trimmedLabel-3-0'],
      ['trimmedLabel-3-0', 'trimmedLabel-4-0'],
      ['trimmedLabel-4-0', 'trimmedLabel-5-0'],
    ],
  },
  circleCalculation: {
    summary: '直径は独立した保存先を持たず、読み取るたびにその時点の Radius から計算するので、半径の変更が次の読み取りに反映されます。',
    rows: [
      [
        { id: 'circleCalculation-0-0', label: '初めの保存値', detail: 'Radius = 2', tone: 'reference' },
      ],
      [
        { id: 'circleCalculation-1-0', label: 'Diameter を読む', detail: '2 × 2' },
      ],
      [
        { id: 'circleCalculation-2-0', label: '返る直径', detail: '4', tone: 'success' },
      ],
      [
        { id: 'circleCalculation-3-0', label: '保存値を変更', detail: 'Radius = 5', tone: 'reference' },
      ],
      [
        { id: 'circleCalculation-4-0', label: 'もう一度 Diameter を読む', detail: '5 × 2' },
      ],
      [
        { id: 'circleCalculation-5-0', label: '新しく返る直径', detail: '10', tone: 'success' },
      ],
    ],
    edges: [
      ['circleCalculation-0-0', 'circleCalculation-1-0'],
      ['circleCalculation-1-0', 'circleCalculation-2-0'],
      ['circleCalculation-2-0', 'circleCalculation-3-0'],
      ['circleCalculation-3-0', 'circleCalculation-4-0'],
      ['circleCalculation-4-0', 'circleCalculation-5-0'],
    ],
  },
  fullNameExercise: {
    summary: '氏名の演習では First を変えずに Last だけを更新し、次に FullName を読むと新しい姓と元の名が組み合わさります。',
    rows: [
      [
        { id: 'fullNameExercise-0-0', label: '最初に保存', detail: 'Last = 鈴木', tone: 'reference' },
        { id: 'fullNameExercise-0-1', label: '最初に保存', detail: 'First = 花子', tone: 'reference' },
      ],
      [
        { id: 'fullNameExercise-1-0', label: 'FullName を読む', detail: '姓と名をつなぐ' },
      ],
      [
        { id: 'fullNameExercise-2-0', label: '1 回目の結果', detail: '鈴木 花子', tone: 'success' },
      ],
      [
        { id: 'fullNameExercise-3-0', label: 'Last だけを変更', detail: 'Last = 田中', tone: 'reference' },
        { id: 'fullNameExercise-3-1', label: 'First は同じ', detail: 'First = 花子', tone: 'reference' },
      ],
      [
        { id: 'fullNameExercise-4-0', label: 'もう一度 FullName を読む', detail: '今の姓と名をつなぐ' },
      ],
      [
        { id: 'fullNameExercise-5-0', label: '2 回目の結果', detail: '田中 花子', tone: 'success' },
      ],
    ],
    edges: [
      ['fullNameExercise-0-0', 'fullNameExercise-1-0'],
      ['fullNameExercise-0-1', 'fullNameExercise-1-0'],
      ['fullNameExercise-1-0', 'fullNameExercise-2-0'],
      ['fullNameExercise-2-0', 'fullNameExercise-3-0'],
      ['fullNameExercise-2-0', 'fullNameExercise-3-1'],
      ['fullNameExercise-3-0', 'fullNameExercise-4-0'],
      ['fullNameExercise-3-1', 'fullNameExercise-4-0'],
      ['fullNameExercise-4-0', 'fullNameExercise-5-0'],
    ],
  },
  hpExercise: {
    summary: '体力の演習では代入のたびに同じ範囲の確認を通り、80、150、-20 がそれぞれ 80、100、0 として保存されます。',
    rows: [
      [
        { id: 'hpExercise-0-0', label: '最初に渡す値', detail: '80' },
        { id: 'hpExercise-0-1', label: '次に渡す値', detail: '150' },
        { id: 'hpExercise-0-2', label: '最後に渡す値', detail: '-20' },
      ],
      [
        { id: 'hpExercise-1-0', label: '0 ～ 100 と比べる', detail: '範囲内' },
        { id: 'hpExercise-1-1', label: '0 ～ 100 と比べる', detail: '上限より大きい' },
        { id: 'hpExercise-1-2', label: '0 ～ 100 と比べる', detail: '下限より小さい' },
      ],
      [
        { id: 'hpExercise-2-0', label: '保存する値を決める', detail: '80 のまま' },
        { id: 'hpExercise-2-1', label: '保存する値を決める', detail: '100 に直す' },
        { id: 'hpExercise-2-2', label: '保存する値を決める', detail: '0 に直す' },
      ],
      [
        { id: 'hpExercise-3-0', label: '同じ field を書き換える', detail: '80', tone: 'value' },
        { id: 'hpExercise-3-1', label: '同じ field を書き換える', detail: '100', tone: 'value' },
        { id: 'hpExercise-3-2', label: '同じ field を書き換える', detail: '0', tone: 'value' },
      ],
      [
        { id: 'hpExercise-4-0', label: '直後に Hp を読む', detail: '80', tone: 'success' },
        { id: 'hpExercise-4-1', label: '直後に Hp を読む', detail: '100', tone: 'success' },
        { id: 'hpExercise-4-2', label: '直後に Hp を読む', detail: '0', tone: 'success' },
      ],
    ],
    edges: [
      ['hpExercise-0-0', 'hpExercise-1-0'],
      ['hpExercise-0-1', 'hpExercise-1-1'],
      ['hpExercise-0-2', 'hpExercise-1-2'],
      ['hpExercise-1-0', 'hpExercise-2-0'],
      ['hpExercise-1-1', 'hpExercise-2-1'],
      ['hpExercise-1-2', 'hpExercise-2-2'],
      ['hpExercise-2-0', 'hpExercise-3-0'],
      ['hpExercise-2-1', 'hpExercise-3-1'],
      ['hpExercise-2-2', 'hpExercise-3-2'],
      ['hpExercise-3-0', 'hpExercise-4-0'],
      ['hpExercise-3-1', 'hpExercise-4-1'],
      ['hpExercise-3-2', 'hpExercise-4-2'],
    ],
  },
  productExercise: {
    summary: '商品の演習では作成時に名前と価格をそろえ、税込価格を読むと保存した 200 円から 220 円を計算します。',
    rows: [
      [
        { id: 'productExercise-0-0', label: '作成時に指定', detail: 'Name = お茶' },
        { id: 'productExercise-0-1', label: '作成時に指定', detail: 'Price = 200' },
      ],
      [
        { id: 'productExercise-1-0', label: '必須の Name を確認', detail: 'お茶 → 指定あり' },
        { id: 'productExercise-1-1', label: 'init で価格を保存', detail: '200', tone: 'reference' },
      ],
      [
        { id: 'productExercise-2-0', label: '作成後に名前を読む', detail: 'お茶' },
        { id: 'productExercise-2-1', label: 'PriceWithTax を読む', detail: '200 × 110 ÷ 100' },
      ],
      [
        { id: 'productExercise-3-0', label: '表示に使う名前', detail: 'お茶' },
        { id: 'productExercise-3-1', label: '計算結果', detail: '220', tone: 'value' },
      ],
      [
        { id: 'productExercise-4-0', label: '1 つの表示へ', detail: 'お茶: 200円 (税込 220円)', tone: 'success' },
      ],
    ],
    edges: [
      ['productExercise-0-0', 'productExercise-1-0'],
      ['productExercise-0-1', 'productExercise-1-1'],
      ['productExercise-1-0', 'productExercise-2-0'],
      ['productExercise-1-1', 'productExercise-2-1'],
      ['productExercise-2-0', 'productExercise-3-0'],
      ['productExercise-2-1', 'productExercise-3-1'],
      ['productExercise-3-0', 'productExercise-4-0'],
      ['productExercise-3-1', 'productExercise-4-0'],
    ],
  },
  privateAccess: {
    summary: '口座の外から balance を直接変えようとするとコンパイルで止まり、公開した操作からだけ中の残高へ届きます。',
    rows: [
      [
        { id: 'privateAccess-0-0', label: '口座の外から頼む', detail: 'Deposit(1000)' },
        { id: 'privateAccess-0-1', label: '直接代入する試み', detail: 'balance = 999999' },
      ],
      [
        { id: 'privateAccess-1-0', label: 'public の入り口', detail: 'Deposit が受け取る' },
        { id: 'privateAccess-1-1', label: 'private の境界', detail: '外からは使えない', tone: 'warning' },
      ],
      [
        { id: 'privateAccess-2-0', label: 'クラスの中で行う', detail: 'amount > 0 を確認' },
        { id: 'privateAccess-2-1', label: '実行前に分かる', detail: 'CS0122', tone: 'warning' },
      ],
      [
        { id: 'privateAccess-3-0', label: '保存先に届く処理', detail: 'balance += amount' },
      ],
      [
        { id: 'privateAccess-4-0', label: '中の残高', detail: '1000', tone: 'value' },
      ],
      [
        { id: 'privateAccess-5-0', label: '外へ値を返す入り口', detail: 'GetBalance()' },
      ],
    ],
    edges: [
      ['privateAccess-0-0', 'privateAccess-1-0'],
      ['privateAccess-0-1', 'privateAccess-1-1'],
      ['privateAccess-1-0', 'privateAccess-2-0'],
      ['privateAccess-1-1', 'privateAccess-2-1'],
      ['privateAccess-2-0', 'privateAccess-3-0'],
      ['privateAccess-3-0', 'privateAccess-4-0'],
      ['privateAccess-4-0', 'privateAccess-5-0'],
    ],
  },
  visitsAccessors: {
    summary: 'Visits++ は値を読む操作と書く操作の両方を使い、2 回の実行で保存した来店回数が 0 から 2 に変わります。',
    rows: [
      [
        { id: 'visitsAccessors-0-0', label: '最初の Visits', detail: '0', tone: 'value' },
      ],
      [
        { id: 'visitsAccessors-1-0', label: '1 回目に get で読む', detail: '0' },
      ],
      [
        { id: 'visitsAccessors-2-0', label: '1 を足して set で保存', detail: '1', tone: 'value' },
      ],
      [
        { id: 'visitsAccessors-3-0', label: '2 回目に get で読む', detail: '1' },
      ],
      [
        { id: 'visitsAccessors-4-0', label: '1 を足して set で保存', detail: '2', tone: 'value' },
      ],
      [
        { id: 'visitsAccessors-5-0', label: 'Show が Visits を読む', detail: '来店 2 回', tone: 'success' },
      ],
    ],
    edges: [
      ['visitsAccessors-0-0', 'visitsAccessors-1-0'],
      ['visitsAccessors-1-0', 'visitsAccessors-2-0'],
      ['visitsAccessors-2-0', 'visitsAccessors-3-0'],
      ['visitsAccessors-3-0', 'visitsAccessors-4-0'],
      ['visitsAccessors-4-0', 'visitsAccessors-5-0'],
    ],
  },
  targetRejected: {
    summary: '80 の代入では set の途中で戻るため target への代入まで進まず、次の get も前に保存した 22 を返します。',
    rows: [
      [
        { id: 'targetRejected-0-0', label: '22 を入れた後の保存値', detail: 'target = 22', tone: 'value' },
      ],
      [
        { id: 'targetRejected-1-0', label: '次の代入', detail: 't.Target = 80' },
      ],
      [
        { id: 'targetRejected-2-0', label: 'set の value', detail: '80' },
      ],
      [
        { id: 'targetRejected-3-0', label: '10 未満か 30 より大きいか', detail: '80 > 30 → はい' },
      ],
      [
        { id: 'targetRejected-4-0', label: '範囲外の処理', detail: '表示して return', tone: 'warning' },
      ],
      [
        { id: 'targetRejected-5-0', label: 'target へ代入する行', detail: 'ここには進まない' },
      ],
      [
        { id: 'targetRejected-6-0', label: '次の get が読む保存値', detail: '22 のまま', tone: 'success' },
      ],
    ],
    edges: [
      ['targetRejected-0-0', 'targetRejected-1-0'],
      ['targetRejected-1-0', 'targetRejected-2-0'],
      ['targetRejected-2-0', 'targetRejected-3-0'],
      ['targetRejected-3-0', 'targetRejected-4-0'],
      ['targetRejected-4-0', 'targetRejected-5-0'],
      ['targetRejected-5-0', 'targetRejected-6-0'],
    ],
  },
  rejectOrCorrect: {
    summary: 'Target は範囲外なら保存を止め、Gauge.Level は端の値に直してから保存するため、範囲外への対応が異なります。',
    rows: [
      [
        { id: 'rejectOrCorrect-0-0', label: 'Target に渡す', detail: '80' },
        { id: 'rejectOrCorrect-0-1', label: 'Gauge.Level に渡す', detail: '250' },
      ],
      [
        { id: 'rejectOrCorrect-1-0', label: '認める範囲', detail: '10 ～ 30' },
        { id: 'rejectOrCorrect-1-1', label: '認める範囲', detail: '0 ～ 100' },
      ],
      [
        { id: 'rejectOrCorrect-2-0', label: '範囲外と分かる', detail: '80 > 30' },
        { id: 'rejectOrCorrect-2-1', label: '範囲外と分かる', detail: '250 > 100' },
      ],
      [
        { id: 'rejectOrCorrect-3-0', label: '保存前にすること', detail: 'return で止める' },
        { id: 'rejectOrCorrect-3-1', label: '保存前にすること', detail: 'Math.Clamp → 100' },
      ],
      [
        { id: 'rejectOrCorrect-4-0', label: '保存先の結果', detail: '前の 22 を保つ', tone: 'value' },
        { id: 'rejectOrCorrect-4-1', label: '保存先の結果', detail: 'field に 100 を入れる', tone: 'value' },
      ],
      [
        { id: 'rejectOrCorrect-5-0', label: '次に読む値', detail: '22', tone: 'success' },
        { id: 'rejectOrCorrect-5-1', label: '次に読む値', detail: '100', tone: 'success' },
      ],
    ],
    edges: [
      ['rejectOrCorrect-0-0', 'rejectOrCorrect-1-0'],
      ['rejectOrCorrect-0-1', 'rejectOrCorrect-1-1'],
      ['rejectOrCorrect-1-0', 'rejectOrCorrect-2-0'],
      ['rejectOrCorrect-1-1', 'rejectOrCorrect-2-1'],
      ['rejectOrCorrect-2-0', 'rejectOrCorrect-3-0'],
      ['rejectOrCorrect-2-1', 'rejectOrCorrect-3-1'],
      ['rejectOrCorrect-3-0', 'rejectOrCorrect-4-0'],
      ['rejectOrCorrect-3-1', 'rejectOrCorrect-4-1'],
      ['rejectOrCorrect-4-0', 'rejectOrCorrect-5-0'],
      ['rejectOrCorrect-4-1', 'rejectOrCorrect-5-1'],
    ],
  },
  circumferenceRead: {
    summary: 'Circle は Radius を元に円周を計算し、小数第 2 位まで表示する指定によって画面には 12.57 が出ます。',
    rows: [
      [
        { id: 'circumferenceRead-0-0', label: 'c が保存している半径', detail: 'Radius = 2', tone: 'reference' },
      ],
      [
        { id: 'circumferenceRead-1-0', label: 'Circumference を読む', detail: '2 × Math.PI × Radius' },
      ],
      [
        { id: 'circumferenceRead-2-0', label: '保存した半径を使う', detail: '2 × Math.PI × 2' },
      ],
      [
        { id: 'circumferenceRead-3-0', label: '返る計算結果', detail: '約 12.56637' },
      ],
      [
        { id: 'circumferenceRead-4-0', label: 'F2 の表示指定', detail: '小数第 2 位まで' },
      ],
      [
        { id: 'circumferenceRead-5-0', label: '画面へ', detail: '円周 12.57', tone: 'success' },
      ],
    ],
    edges: [
      ['circumferenceRead-0-0', 'circumferenceRead-1-0'],
      ['circumferenceRead-1-0', 'circumferenceRead-2-0'],
      ['circumferenceRead-2-0', 'circumferenceRead-3-0'],
      ['circumferenceRead-3-0', 'circumferenceRead-4-0'],
      ['circumferenceRead-4-0', 'circumferenceRead-5-0'],
    ],
  },
  personComputedName: {
    summary: 'Person の FullName は姓と名を別々の保存先から取り出し、読み取った時点で山田と太郎をつないで返します。',
    rows: [
      [
        { id: 'personComputedName-0-0', label: '初期化子の指定', detail: 'Last = 山田' },
        { id: 'personComputedName-0-1', label: '初期化子の指定', detail: 'First = 太郎' },
      ],
      [
        { id: 'personComputedName-1-0', label: 'p に保存する姓', detail: '山田', tone: 'reference' },
        { id: 'personComputedName-1-1', label: 'p に保存する名', detail: '太郎', tone: 'reference' },
      ],
      [
        { id: 'personComputedName-2-0', label: 'p.FullName を読む', detail: '保存した Last と First を読む' },
      ],
      [
        { id: 'personComputedName-3-0', label: '間に空白を入れてつなぐ', detail: '山田 ＋ 空白 ＋ 太郎' },
      ],
      [
        { id: 'personComputedName-4-0', label: '返る文字列', detail: '山田 太郎' },
      ],
      [
        { id: 'personComputedName-5-0', label: '画面へ', detail: '山田 太郎', tone: 'success' },
      ],
    ],
    edges: [
      ['personComputedName-0-0', 'personComputedName-1-0'],
      ['personComputedName-0-1', 'personComputedName-1-1'],
      ['personComputedName-1-0', 'personComputedName-2-0'],
      ['personComputedName-1-1', 'personComputedName-2-0'],
      ['personComputedName-2-0', 'personComputedName-3-0'],
      ['personComputedName-3-0', 'personComputedName-4-0'],
      ['personComputedName-4-0', 'personComputedName-5-0'],
    ],
  },
} satisfies Record<string, ConceptDiagram>;
