import type { ConceptDiagram } from '../reference/concept-diagram';

export const fileLessonDiagrams = {
  notes: {
    summary: 'メモのコードは2行の文字列をファイルに保存し、読み直した配列の2要素を順番に画面へ送ります。',
    rows: [
      [{ id: 'text', label: '保存する文字列', detail: '机を並べる\n花を飾る' }],
      [{ id: 'file', label: 'lecture-notes.txt', detail: '1行目 机を並べる\n2行目 花を飾る' }],
      [{ id: 'first', label: 'lines[0]', detail: '机を並べる', code: true }, { id: 'second', label: 'lines[1]', detail: '花を飾る', code: true }],
      [{ id: 'length', label: 'lines.Length', detail: '2', code: true }],
      [{ id: 'out', label: '表示される順番', detail: '準備: 2 件\n机を並べる\n花を飾る', code: true, tone: 'success' }],
    ],
    edges: [['text', 'file'], ['file', 'first'], ['file', 'second'], ['first', 'length'], ['second', 'length'], ['length', 'out']],
  },
  lineEnds: {
    summary: '保存した2行の区切りに使った改行は、読み取った配列の文字列には含まれず、最後の改行の後に余分な要素も増えません。',
    rows: [
      [{ id: 'text', label: '書き込む文字列', detail: '机を並べる\\n花を飾る\\n', code: true }],
      [{ id: 'one', label: '最初の改行まで', detail: '机を並べる' }, { id: 'two', label: '次の改行まで', detail: '花を飾る' }],
      [{ id: 'read1', label: 'lines[0] の中身', detail: '机を並べる', code: true }, { id: 'read2', label: 'lines[1] の中身', detail: '花を飾る', code: true }],
      [{ id: 'result', label: '読み取った配列', detail: '改行を含まない2要素' }],
    ],
    edges: [['text', 'one'], ['text', 'two'], ['one', 'read1'], ['two', 'read2'], ['read1', 'result'], ['read2', 'result']],
  },
  emptyFile: {
    summary: '空ファイルを読むと配列は0要素になり、lines[0]を取り出す道は失敗しますが、foreachは中を一度も動かさずに終わります。',
    rows: [
      [{ id: 'file', label: '空のファイル', detail: '読む行がない' }],
      [{ id: 'array', label: 'ReadAllLines の戻り値', detail: '0要素の配列' }],
      [{ id: 'index', label: 'lines[0] を取り出す', detail: '最初の要素がない', code: true }, { id: 'each', label: 'foreach で読む', detail: '取り出す要素がない', code: true }],
      [{ id: 'fail', label: '失敗する', detail: '0番目も存在しない', tone: 'warning' }, { id: 'end', label: 'そのまま終わる', detail: '中を実行する回数は0回', tone: 'success' }],
    ],
    edges: [['file', 'array'], ['array', 'index'], ['array', 'each'], ['index', 'fail'], ['each', 'end']],
  },
  csv: {
    summary: 'CSVの例は見出しの次から紙皿12個と紙コップ8個を読み、文字列の個数を整数にして合計を0、12、20と変えます。',
    rows: [
      [{ id: 'header', label: 'lines[0]', detail: 'name,count', code: true }, { id: 'start', label: 'for の開始', detail: 'i = 1', code: true }],
      [{ id: 'paper', label: 'i = 1', detail: '紙皿,12', code: true }, { id: 'cup', label: 'i = 2', detail: '紙コップ,8', code: true }],
      [{ id: 'parts1', label: 'Split の結果', detail: '紙皿 ／ "12"' }, { id: 'parts2', label: 'Split の結果', detail: '紙コップ ／ "8"' }],
      [{ id: 'int1', label: '整数に直す', detail: 'count: 12', code: true }, { id: 'int2', label: '整数に直す', detail: 'count: 8', code: true }],
      [{ id: 'sum1', label: '最初の加算後', detail: 'total: 0 → 12', code: true }, { id: 'sum2', label: '次の加算後', detail: 'total: 12 → 20', code: true }],
      [{ id: 'out', label: '最後の表示', detail: '合計: 20 個', code: true, tone: 'success' }],
    ],
    edges: [['start', 'paper'], ['start', 'cup'], ['paper', 'parts1'], ['cup', 'parts2'], ['parts1', 'int1'], ['parts2', 'int2'], ['int1', 'sum1'], ['int2', 'sum2'], ['sum1', 'out'], ['sum2', 'out']],
  },
  columns: {
    summary: '紙皿,12をカンマで分けると品名が0番、個数の文字列が1番に入り、数へ直すのは1番の値です。',
    rows: [
      [{ id: 'line', label: '読み取った1行', detail: '紙皿,12', code: true }],
      [{ id: 'split', label: 'カンマを境目に分ける', detail: 'Split(",")', code: true }],
      [{ id: 'name', label: 'cells[0]', detail: '"紙皿"', code: true }, { id: 'number', label: 'cells[1]', detail: '"12"', code: true }],
      [{ id: 'label', label: '品名として使う', detail: '紙皿' }, { id: 'parse', label: 'int.Parse で整数へ', detail: '12', code: true }],
      [{ id: 'out', label: '表示する行', detail: '紙皿: 12 個', code: true, tone: 'success' }],
    ],
    edges: [['line', 'split'], ['split', 'name'], ['split', 'number'], ['name', 'label'], ['number', 'parse'], ['label', 'out'], ['parse', 'out']],
  },
  validate: {
    summary: '検査の例では紙皿12個と花0個が合計へ進み、紙コップの不明と空の品名の2行は除外へ進みます。',
    rows: [
      [{ id: 'paper', label: '紙皿,12', code: true }, { id: 'cup', label: '紙コップ,不明', code: true }, { id: 'blank', label: ',5', code: true }, { id: 'flower', label: '花,0', code: true }],
      [{ id: 'okay', label: '名前あり・整数', detail: '12は0以上' }, { id: 'badNumber', label: '整数にできない', detail: '不明', tone: 'warning' }, { id: 'badName', label: '名前が空', detail: '空文字列', tone: 'warning' }, { id: 'zero', label: '名前あり・整数', detail: '0も0以上' }],
      [{ id: 'sum', label: '合計に入る', detail: '12 + 0 = 12' }, { id: 'skip', label: '除外に数える', detail: '1 + 1 = 2' }],
      [{ id: 'out', label: '標準出力', detail: '合計: 12 個\n除外: 2 行', code: true, tone: 'success' }],
    ],
    edges: [['paper', 'okay'], ['cup', 'badNumber'], ['blank', 'badName'], ['flower', 'zero'], ['okay', 'sum'], ['zero', 'sum'], ['badNumber', 'skip'], ['badName', 'skip'], ['sum', 'out'], ['skip', 'out']],
  },
  continue: {
    summary: '紙コップ,不明では除外数を増やしてcontinueへ進み、その回の加算を飛ばしたあと、次の花,0は合計へ進みます。',
    rows: [
      [{ id: 'cup', label: '紙コップ,不明 の回', code: true }],
      [{ id: 'invalid', label: '整数にできない', detail: 'skipped: 0 → 1', code: true }],
      [{ id: 'next', label: 'continue', detail: 'この回の加算を飛ばす', code: true }],
      [{ id: 'blank', label: '次の ,5 の回', detail: '名前が空で除外数は2' }],
      [{ id: 'flower', label: 'その次の 花,0 の回', detail: '有効な0個として加算へ' }],
      [{ id: 'sum', label: '最後の合計', detail: '12 + 0 = 12', tone: 'success' }],
    ],
    edges: [['cup', 'invalid'], ['invalid', 'next'], ['next', 'blank'], ['blank', 'flower'], ['flower', 'sum']],
  },
  shortCircuit: {
    summary: '列数の検査を左に置くと、2列でない行ではそこで条件が真になり、存在しないcells[1]を調べる道へ進みません。',
    rows: [
      [{ id: 'length', label: 'まず列数を確かめる', detail: 'cells.Length != 2', code: true }],
      [{ id: 'bad', label: '真・2列ではない', tone: 'warning' }, { id: 'good', label: '偽・2列ある' }],
      [{ id: 'stop', label: '|| の右を調べない', detail: 'その行は除外へ' }, { id: 'inspect', label: '次の条件を調べる', detail: '品名と個数を確認' }],
      [{ id: 'safe', label: '存在しない列を使わない', detail: 'cells[1] へ進まない', code: true, tone: 'success' }, { id: 'number', label: '個数の文字列を確認', detail: 'cells[1]', code: true }],
    ],
    edges: [['length', 'bad'], ['length', 'good'], ['bad', 'stop'], ['good', 'inspect'], ['stop', 'safe'], ['inspect', 'number']],
  },
  boxes: {
    summary: '箱数の例では紙皿12個は2箱、紙コップ8個は1箱に変わり、見出しに続く2行として報告用のリストに入ります。',
    rows: [
      [{ id: 'paper', label: '紙皿', detail: '12個' }, { id: 'cup', label: '紙コップ', detail: '8個' }],
      [{ id: 'calc1', label: '(count + 9) / 10', detail: '21 / 10 → 2', code: true }, { id: 'calc2', label: '(count + 9) / 10', detail: '17 / 10 → 1', code: true }],
      [{ id: 'row1', label: '追加する行', detail: '紙皿,2', code: true }, { id: 'row2', label: '追加する行', detail: '紙コップ,1', code: true }],
      [{ id: 'list', label: 'report に並ぶ行', detail: 'name,boxes\n紙皿,2\n紙コップ,1', code: true }],
      [{ id: 'file', label: '保存先', detail: 'lecture-report.csv', code: true, tone: 'success' }],
    ],
    edges: [['paper', 'calc1'], ['cup', 'calc2'], ['calc1', 'row1'], ['calc2', 'row2'], ['row1', 'list'], ['row2', 'list'], ['list', 'file']],
  },
  join: {
    summary: 'リストの3行はJoinで行間に改行が入り、さらに最後の改行を足してから、ひとつの文字列としてファイルに保存されます。',
    rows: [
      [{ id: 'header', label: 'report の0番', detail: 'name,boxes', code: true }, { id: 'paper', label: 'report の1番', detail: '紙皿,2', code: true }, { id: 'cup', label: 'report の2番', detail: '紙コップ,1', code: true }],
      [{ id: 'join', label: 'string.Join("\\n", report)', detail: 'name,boxes\\n紙皿,2\\n紙コップ,1', code: true }],
      [{ id: 'last', label: '最後にも改行を付ける', detail: '+ "\\n"', code: true }],
      [{ id: 'file', label: 'WriteAllText で保存', detail: '3行とも末尾に改行' }],
      [{ id: 'read', label: '保存した中身を読み直す', detail: 'Console.Write で表示', tone: 'success' }],
    ],
    edges: [['header', 'join'], ['paper', 'join'], ['cup', 'join'], ['join', 'last'], ['last', 'file'], ['file', 'read']],
  },
  writer: {
    summary: 'usingの中で2行をStreamWriterへ送り、中かっこを抜けると残った文字を書き出して閉じるので、そのあとで保存内容を読み直せます。',
    rows: [
      [{ id: 'open', label: 'using の中へ', detail: 'lecture-card.txt を開く' }],
      [{ id: 'first', label: '最初の WriteLine', detail: 'お花見係へ' }],
      [{ id: 'second', label: '次の WriteLine', detail: '紙皿を 2 箱お願いします' }],
      [{ id: 'close', label: '中かっこを抜ける', detail: '残りを書き出し、閉じる' }],
      [{ id: 'read', label: 'using の外で読む', detail: 'File.ReadAllText', code: true }],
      [{ id: 'out', label: '表示される2行', detail: 'お花見係へ\n紙皿を 2 箱お願いします', tone: 'success' }],
    ],
    edges: [['open', 'first'], ['first', 'second'], ['second', 'close'], ['close', 'read'], ['read', 'out']],
  },
  usingRoles: {
    summary: '先頭のusing System.Textは名前を短く書く指定で、StreamWriterを囲むusing文は中かっこを抜けるときの後片付けにつながります。',
    rows: [
      [{ id: 'namespace', label: '先頭の using', detail: 'using System.Text;', code: true }, { id: 'scope', label: '書き込みを囲む using', detail: 'using (StreamWriter …)', code: true }],
      [{ id: 'short', label: '名前を短く書く', detail: 'UTF8Encoding', code: true }, { id: 'inside', label: '中かっこの中', detail: '2回の WriteLine' }],
      [{ id: 'encoding', label: '文字の保存方法を用意', detail: 'UTF-8' }, { id: 'leave', label: '中かっこを抜ける', detail: '後片付けが呼ばれる' }],
      [{ id: 'format', label: '書く文字の決まり', detail: '日本語も同じ決まりで保存' }, { id: 'closed', label: '使い終わったファイル', detail: '残りを書き出して閉じる', tone: 'success' }],
    ],
    edges: [['namespace', 'short'], ['scope', 'inside'], ['short', 'encoding'], ['inside', 'leave'], ['encoding', 'format'], ['leave', 'closed']],
  },
} satisfies Record<string, ConceptDiagram>;
