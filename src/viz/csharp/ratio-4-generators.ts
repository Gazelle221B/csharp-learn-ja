import type { ConceptDiagram } from '../reference/concept-diagram';

export const generatorDiagrams = {
  partial: {
    summary: 'Workshop の二つの partial 宣言が一つのクラスになり、Badge の名前の行と中身の行がつながって、呼び出し元へ準備中を返します。',
    rows: [
      [{ id: 'declaration', label: '一つ目の Workshop', detail: 'Badge の名前を書く' }, { id: 'body', label: '二つ目の Workshop', detail: 'Badge の中身を書く' }],
      [{ id: 'join', label: '同じ partial class', detail: '一つの Workshop に合わさる' }],
      [{ id: 'call', label: 'Workshop.Badge()', detail: '名前に対応する中身へ進む' }],
      [{ id: 'return', label: 'Badge の戻り値', detail: '準備中', tone: 'value' }],
      [{ id: 'print', label: 'Console.WriteLine', detail: '準備中', tone: 'success' }],
    ],
    edges: [['declaration', 'join'], ['body', 'join'], ['join', 'call'], ['call', 'return'], ['return', 'print']],
  },
  locker: {
    summary: 'K-07 は K- の後に数字が二つで末尾になるため通り、K-107 は数字二つを読んだ後にも 7 が残るため通りません。',
    rows: [
      [{ id: 'good', label: '1 枚目', detail: 'K-07' }, { id: 'bad', label: '2 枚目', detail: 'K-107' }],
      [{ id: 'start1', label: '先頭の K-', detail: '一致' }, { id: 'start2', label: '先頭の K-', detail: '一致' }],
      [{ id: 'digits1', label: '数字を二つ読む', detail: '0 ／ 7' }, { id: 'digits2', label: '数字を二つ読む', detail: '1 ／ 0' }],
      [{ id: 'end1', label: 'ここで末尾か', detail: '残りなし' }, { id: 'end2', label: 'ここで末尾か', detail: '7 が残る', tone: 'warning' }],
      [{ id: 'true', label: 'IsMatch の結果', detail: 'True', tone: 'success' }, { id: 'false', label: 'IsMatch の結果', detail: 'False', tone: 'warning' }],
    ],
    edges: [['good', 'start1'], ['bad', 'start2'], ['start1', 'digits1'], ['start2', 'digits2'], ['digits1', 'end1'], ['digits2', 'end2'], ['end1', 'true'], ['end2', 'false']],
  },
  generatedRegex: {
    summary: 'GeneratedRegex の目印に書いた K- と数字二つの決まりから、コンパイル中に Code の中身を作り、実行中はその Code が返す道具で札を調べます。',
    rows: [
      [{ id: 'rule', label: '手で決めて書く', detail: 'K- ＋ 数字二つ ＋ 末尾' }],
      [{ id: 'attribute', label: 'GeneratedRegex の目印', detail: 'Code の名前の行に付ける' }],
      [{ id: 'generate', label: 'コンパイル中', detail: '.NET SDK が Code の中身を足す', tone: 'accent' }],
      [{ id: 'call', label: '実行中に呼ぶ', detail: 'Locker.Code()' }],
      [{ id: 'regex', label: '返ってくる道具', detail: 'Regex' }],
      [{ id: 'good', label: 'K-07 を渡す', detail: 'True', tone: 'success' }, { id: 'bad', label: 'K-107 を渡す', detail: 'False', tone: 'warning' }],
    ],
    edges: [['rule', 'attribute'], ['attribute', 'generate'], ['generate', 'call'], ['call', 'regex'], ['regex', 'good'], ['regex', 'bad']],
  },
  jsonRuntime: {
    summary: '実行中に調べる JSON の例では PackingSlip の型から項目の情報を読み、slip が持つ B2 と 3 をその項目に沿って書き出します。',
    rows: [
      [{ id: 'slip', label: 'slip の値', detail: 'Shelf = B2\nBoxes = 3', tone: 'value' }],
      [{ id: 'serialize', label: 'Serialize に渡す', detail: 'slip と options' }],
      [{ id: 'resolver', label: '実行中に調べる', detail: 'DefaultJsonTypeInfoResolver' }],
      [{ id: 'info', label: 'PackingSlip の項目', detail: 'Shelf は文字列\nBoxes は整数' }],
      [{ id: 'values', label: '項目に値を入れる', detail: 'Shelf ← B2\nBoxes ← 3', tone: 'value' }],
      [{ id: 'json', label: 'JSON の文字列へ', detail: '"Shelf":"B2"\n"Boxes":3', tone: 'success' }],
    ],
    edges: [['slip', 'serialize'], ['serialize', 'resolver'], ['resolver', 'info'], ['info', 'values'], ['values', 'json']],
  },
  jsonGenerated: {
    summary: 'JsonSerializable に PackingSlip を指定すると、コンパイル中に項目の情報が用意され、実行中はその情報と slip の値を合わせて JSON を作ります。',
    rows: [
      [{ id: 'type', label: '先に決める型', detail: 'PackingSlip' }],
      [{ id: 'mark', label: 'JsonSerializable の目印', detail: 'PackingJson に付ける' }],
      [{ id: 'generated', label: 'コンパイル中に用意', detail: 'Shelf ／ Boxes の項目情報', tone: 'accent' }],
      [{ id: 'info', label: '実行中に取り出す', detail: 'PackingJson.Default.PackingSlip' }, { id: 'values', label: '実行中の slip', detail: 'B2 ／ 3', tone: 'value' }],
      [{ id: 'serialize', label: 'Serialize に両方を渡す', detail: '項目の情報 ＋ 今の値' }],
      [{ id: 'out', label: 'JSON の文字列へ', detail: '"Shelf":"B2"\n"Boxes":3', tone: 'success' }],
    ],
    edges: [['type', 'mark'], ['mark', 'generated'], ['generated', 'info'], ['info', 'serialize'], ['values', 'serialize'], ['serialize', 'out']],
  },
  library: {
    summary: 'LibraryImport の目印は外の部品と呼ぶ関数を指定し、実行前に値を渡して結果を受け取る橋渡しのコードを作ります。',
    rows: [
      [{ id: 'target', label: '手で指定する', detail: '外の部品 ／ 関数の名前' }],
      [{ id: 'mark', label: 'メソッドの目印', detail: 'LibraryImport' }],
      [{ id: 'generate', label: '実行前に用意', detail: '橋渡しのコード', tone: 'accent' }],
      [{ id: 'input', label: 'アプリから呼ぶ', detail: '値を外の関数へ渡す' }],
      [{ id: 'external', label: '.NET の外', detail: 'OS や C の部品が処理する' }],
      [{ id: 'result', label: 'アプリへ戻る', detail: '処理の結果を受け取る', tone: 'success' }],
    ],
    edges: [['target', 'mark'], ['mark', 'generate'], ['generate', 'input'], ['input', 'external'], ['external', 'result']],
  },
  badgeGeneration: {
    summary: 'BadgeGenerator は Initialize で処理を登録し、AddSource に WorkshopBadge.g.cs とコードの文字列を渡して、Text が工作室の受付を持つクラスを追加します。',
    rows: [
      [{ id: 'generator', label: 'Generator の目印', detail: 'BadgeGenerator を道具として使う' }],
      [{ id: 'initialize', label: 'Initialize', detail: '生成する手順を用意' }],
      [{ id: 'register', label: '最初に足す処理を登録', detail: 'RegisterPostInitializationOutput' }],
      [{ id: 'add', label: 'AddSource に渡す', detail: 'ファイル名 ＋ C# の文字列' }],
      [{ id: 'file', label: '追加されるファイル名', detail: 'WorkshopBadge.g.cs' }],
      [{ id: 'class', label: '追加されるクラスの値', detail: 'WorkshopBadge.Text\n工作室の受付', tone: 'value' }],
    ],
    edges: [['generator', 'initialize'], ['initialize', 'register'], ['register', 'add'], ['add', 'file'], ['file', 'class']],
  },
  badgeCall: {
    summary: '本体の Program.cs が WorkshopBadge.Text を読むと、別のプロジェクトの道具が追加したクラスにある工作室の受付が表示に渡ります。',
    rows: [
      [{ id: 'app', label: 'アプリ本体', detail: 'Program.cs' }, { id: 'tool', label: '別のプロジェクト', detail: 'BadgeGenerator' }],
      [{ id: 'call', label: '表示に渡したい値', detail: 'WorkshopBadge.Text' }, { id: 'generate', label: 'コンパイル中に追加', detail: 'WorkshopBadge の定義' }],
      [{ id: 'join', label: '実行できる形にする', detail: '呼ぶ側 ＋ 追加された定義' }],
      [{ id: 'read', label: '実行して Text を読む', detail: '工作室の受付', tone: 'value' }],
      [{ id: 'print', label: 'Console.WriteLine', detail: '工作室の受付', tone: 'success' }],
    ],
    edges: [['app', 'call'], ['tool', 'generate'], ['call', 'join'], ['generate', 'join'], ['join', 'read'], ['read', 'print']],
  },
  badgeChange: {
    summary: 'AddSource の文字列を材料の受け取りへ直して再度コンパイルすると、生成される Text が変わり、同じ呼び出し行の表示も変わります。',
    rows: [
      [{ id: 'old', label: '最初の文字列', detail: '工作室の受付' }, { id: 'new', label: '変更した文字列', detail: '材料の受け取り' }],
      [{ id: 'oldGenerate', label: '最初のコンパイル', detail: 'Text に工作室の受付' }, { id: 'newGenerate', label: 'もう一度コンパイル', detail: 'Text に材料の受け取り' }],
      [{ id: 'oldCall', label: '本体が読む場所', detail: 'WorkshopBadge.Text' }, { id: 'newCall', label: '本体が読む場所', detail: 'WorkshopBadge.Text' }],
      [{ id: 'oldOut', label: '最初の表示', detail: '工作室の受付', tone: 'value' }, { id: 'newOut', label: '変更後の表示', detail: '材料の受け取り', tone: 'success' }],
    ],
    edges: [['old', 'oldGenerate'], ['new', 'newGenerate'], ['oldGenerate', 'oldCall'], ['newGenerate', 'newCall'], ['oldCall', 'oldOut'], ['newCall', 'newOut']],
  },
  ruleTiming: {
    summary: '決まりがコンパイル時に分かると GeneratedRegex から調べる道具を用意でき、実行中に入力される決まりはその場で new Regex に渡します。',
    rows: [
      [{ id: 'known', label: '決まりが分かる時期', detail: 'コンパイルより前' }, { id: 'input', label: '決まりが分かる時期', detail: '実行中の入力後' }],
      [{ id: 'mark', label: '先にソースへ書く', detail: 'GeneratedRegex の目印' }, { id: 'receive', label: '利用者から受け取る', detail: '決まりの文字列' }],
      [{ id: 'generate', label: 'コンパイル中', detail: '調べる処理を用意する' }, { id: 'create', label: '実行中', detail: 'new Regex(受け取った決まり)' }],
      [{ id: 'knownCheck', label: '実行中に札を渡す', detail: '用意済みの道具で調べる', tone: 'success' }, { id: 'inputCheck', label: '実行中に札を渡す', detail: 'その場で作った道具で調べる', tone: 'success' }],
    ],
    edges: [['known', 'mark'], ['input', 'receive'], ['mark', 'generate'], ['receive', 'create'], ['generate', 'knownCheck'], ['create', 'inputCheck']],
  },
  exercise: {
    summary: 'Ticket.Rule が返す決まりを U- と数字二つにすると、U-12 は末尾まで一致し、U-1 は二つ目の数字がないため一致しません。',
    rows: [
      [{ id: 'rule', label: '二つ目の partial class', detail: 'Rule の中身を直す' }],
      [{ id: 'pattern', label: 'Rule が返す決まり', detail: 'U- ＋ 数字二つ ＋ 末尾' }],
      [{ id: 'call', label: 'Ticket.Rule()', detail: '決まりを受け取る' }],
      [{ id: 'good', label: 'IsMatch に渡す', detail: 'U-12' }, { id: 'bad', label: 'IsMatch に渡す', detail: 'U-1' }],
      [{ id: 'match', label: '数字が二つ', detail: '1 ／ 2' }, { id: 'missing', label: '数字が一つ', detail: '二つ目がない', tone: 'warning' }],
      [{ id: 'true', label: '結果', detail: 'True', tone: 'success' }, { id: 'false', label: '結果', detail: 'False', tone: 'warning' }],
    ],
    edges: [['rule', 'pattern'], ['pattern', 'call'], ['call', 'good'], ['call', 'bad'], ['good', 'match'], ['bad', 'missing'], ['match', 'true'], ['missing', 'false']],
  },
} satisfies Record<string, ConceptDiagram>;
