import type { ConceptDiagram } from '../reference/concept-diagram';

export const projectDiagrams = {
  pageSteps: {
    summary: 'このページの進み方です。プロジェクトを分けてソリューションでまとめ、見せる範囲と版を決めます。最後に、コンパイルの前に行を選ぶ書き方と、使い方の説明の書き方を学びます。',
    rows: [
      [{ id: 'split', label: 'プロジェクトを分ける', detail: '参照とソリューション', tone: 'reference' }],
      [{ id: 'show', label: '見せる範囲を決める', detail: 'InternalsVisibleTo', code: true, tone: 'value' }, { id: 'ver', label: '版を決める', detail: 'TargetFramework\nLangVersion', code: true, tone: 'value' }],
      [{ id: 'pre', label: 'コンパイルの前に行を選ぶ', detail: '#if', code: true, tone: 'success' }],
      [{ id: 'doc', label: '使い方を書く', detail: '/// <summary>', code: true, tone: 'success' }],
    ],
    edges: [['split', 'show'], ['split', 'ver'], ['show', 'pre'], ['ver', 'pre'], ['pre', 'doc']],
  },
  oneBigProject: {
    summary: '全部を 1 つのプロジェクトに入れると、どの型もどこからでも使えます。便利ですが、直した所がどこに響くか分かりにくく、値段の計算だけを別のアプリで使い回すこともできません。',
    rows: [
      [{ id: 'one', label: '1 つのプロジェクト', detail: '計算・画面・確かめ', tone: 'reference' }],
      [{ id: 'good', label: 'よい所', detail: 'どの型も使える' }, { id: 'bad1', label: '困る所', detail: '直すと響く先が広い' }, { id: 'bad2', label: '困る所', detail: '計算だけ持ち出せない' }],
      [{ id: 'good1', label: '小さいうちは便利', tone: 'success' }, { id: 'bad11', label: '直す前に全部読む', tone: 'danger' }, { id: 'bad21', label: '別のアプリで写す', tone: 'danger' }],
    ],
    edges: [['one', 'good'], ['one', 'bad1'], ['one', 'bad2'], ['good', 'good1'], ['bad1', 'bad11'], ['bad2', 'bad21']],
  },
  splitProjects: {
    summary: '値段の計算はクラスライブラリの Bakery.Prices に、注文を受ける画面は動かすアプリの Bakery.Shop にします。クラスライブラリは、それだけでは動きません。',
    rows: [
      [{ id: 'app', label: 'パン屋の注文アプリ', tone: 'reference' }],
      [{ id: 'lib', label: 'Bakery.Prices', detail: 'dotnet new classlib', code: true, tone: 'value' }, { id: 'exe', label: 'Bakery.Shop', detail: 'dotnet new console', code: true, tone: 'value' }],
      [{ id: 'lib1', label: '値段の計算', detail: 'それだけでは動かない' }, { id: 'exe1', label: '注文を受ける画面', detail: 'dotnet run で動く' }],
      [{ id: 'lib2', label: 'できる物', detail: 'Bakery.Prices.dll', code: true, tone: 'success' }, { id: 'exe2', label: 'できる物', detail: '動かせるアプリ', tone: 'success' }],
    ],
    edges: [['app', 'lib'], ['app', 'exe'], ['lib', 'lib1'], ['exe', 'exe1'], ['lib1', 'lib2'], ['exe1', 'exe2']],
  },
  referenceDirection: {
    summary: '参照には向きがあります。Bakery.Shop が Bakery.Prices を使い、Bakery.Prices は Bakery.Shop を知りません。使う側から使われる側へ、向きを 1 つにそろえます。',
    rows: [
      [{ id: 'shop', label: 'Bakery.Shop', detail: '使う側', code: true, tone: 'reference' }],
      [{ id: 'ref', label: 'ProjectReference', detail: 'Shop の .csproj に書く', code: true }],
      [{ id: 'prices', label: 'Bakery.Prices', detail: '使われる側', code: true, tone: 'value' }],
      [{ id: 'free', label: 'Shop を知らない', detail: '画面に引きずられない', tone: 'success' }],
    ],
    edges: [['shop', 'ref'], ['ref', 'prices'], ['prices', 'free']],
  },
  solutionCatalog: {
    summary: 'ソリューションは、アプリを作るプロジェクトを並べた目録です。ソリューションをビルドすると、目録のプロジェクトを、使われる側から順にビルドします。',
    rows: [
      [{ id: 'sln', label: 'Bakery.slnx', detail: 'プロジェクトの目録', code: true, tone: 'reference' }],
      [{ id: 'p', label: 'Bakery.Prices', code: true }, { id: 's', label: 'Bakery.Shop', code: true }],
      [{ id: 'build', label: 'dotnet build Bakery.slnx', detail: 'Prices → Shop の順', code: true, tone: 'success' }],
    ],
    edges: [['sln', 'p'], ['sln', 's'], ['p', 'build'], ['s', 'build']],
  },
  slnVsSlnx: {
    summary: '.sln は、プロジェクトごとの長い識別番号やビルドの種類の一覧が並ぶ、人が読みにくい形です。.slnx は XML の短い形です。この例では、既定の設定を使うため、プロジェクトの場所だけが書かれます。',
    rows: [
      [{ id: 'sln', label: '.sln', detail: '長く使われてきた形', code: true }, { id: 'slnx', label: '.slnx', detail: '新しい形', code: true }],
      [{ id: 'sln1', label: '書いてある物', detail: '識別番号・ビルドの一覧' }, { id: 'slnx1', label: 'この例で書かれた物', detail: 'プロジェクトの場所だけ' }],
      [{ id: 'sln2', label: '人が直しにくい', tone: 'warning' }, { id: 'slnx2', label: '人が読んで直しやすい', tone: 'success' }],
      [{ id: 'sln3', label: '古い道具でも開ける', tone: 'success' }, { id: 'slnx3', label: '新しい道具が要る', tone: 'warning' }],
    ],
    edges: [['sln', 'sln1'], ['slnx', 'slnx1'], ['sln1', 'sln2'], ['slnx1', 'slnx2'], ['sln2', 'sln3'], ['slnx2', 'slnx3']],
  },
  slnxTools: {
    summary: '.slnx を扱える道具の版です。.NET SDK は 9.0.200 以降、Visual Studio は 17.14 以降で正式に扱えます。17.13 では試験的な機能でした。.NET 10 SDK の dotnet new sln は .slnx を作ります。',
    rows: [
      [{ id: 'slnx', label: '.slnx を開けるか', tone: 'reference' }],
      [{ id: 'sdk', label: '.NET SDK', detail: '9.0.200 以降' }, { id: 'vs13', label: 'Visual Studio 17.13', detail: '試験的な機能' }, { id: 'vs14', label: 'Visual Studio', detail: '17.14 以降' }],
      [{ id: 'sdk1', label: '扱える', detail: '10 は既定で作る', tone: 'success' }, { id: 'vs131', label: '設定すれば試せる', tone: 'warning' }, { id: 'vs141', label: '正式に扱える', tone: 'success' }],
    ],
    edges: [['slnx', 'sdk'], ['slnx', 'vs13'], ['slnx', 'vs14'], ['sdk', 'sdk1'], ['vs13', 'vs131'], ['vs14', 'vs141']],
  },
  slnxChoice: {
    summary: 'どちらの形にするかは、一緒に作る人の道具で決めます。全員の道具が .slnx を扱えるなら .slnx に、古い道具の人がいるなら .sln のままにします。',
    rows: [
      [{ id: 'ask', label: '全員の道具が .slnx を扱える？' }],
      [{ id: 'yes', label: 'はい' }, { id: 'no', label: 'いいえ' }],
      [{ id: 'yes1', label: '.slnx を使う', detail: 'dotnet sln migrate', code: true, tone: 'success' }, { id: 'no1', label: '.sln のまま', detail: 'dotnet new sln --format sln', code: true, tone: 'warning' }],
    ],
    edges: [['ask', 'yes'], ['ask', 'no'], ['yes', 'yes1'], ['no', 'no1']],
  },
  bakeryFolder: {
    summary: 'リポジトリのパン屋です。Bakery.slnx が 2 つのプロジェクトを並べ、確かめるアプリ Bakery.Check が値段の計算 Bakery.Prices を参照します。',
    rows: [
      [{ id: 'sln', label: 'Bakery.slnx', code: true, tone: 'reference' }],
      [{ id: 'check', label: '確かめるアプリ', detail: 'Bakery.Check', code: true, tone: 'value' }, { id: 'prices', label: '値段の計算', detail: 'Bakery.Prices', code: true, tone: 'value' }],
      [{ id: 'program', label: 'Program.cs', detail: '計算を呼んで表示', code: true }, { id: 'book', label: 'PriceBook.cs\nFriends.cs', detail: '計算と友達の指定', code: true }],
    ],
    edges: [['sln', 'check'], ['sln', 'prices'], ['check', 'program'], ['prices', 'book']],
  },
  internalWall: {
    summary: 'Bakery.Shop から見えるのは、Bakery.Prices の public の Total だけです。internal の WithTax は見えないので、呼ぶとエラー CS0117 になります。',
    rows: [
      [{ id: 'shop', label: 'Bakery.Shop から呼ぶ', code: false, tone: 'reference' }],
      [{ id: 'total', label: 'PriceBook.Total', detail: 'public', code: true }, { id: 'tax', label: 'PriceBook.WithTax', detail: 'internal', code: true }],
      [{ id: 'ok', label: '呼べる', tone: 'success' }, { id: 'ng', label: 'CS0117', detail: '定義がない', tone: 'danger' }],
      [{ id: 'ok1', label: '税込みの合計が返る' }, { id: 'ng1', label: '見えないので「ない」' }],
    ],
    edges: [['shop', 'total'], ['shop', 'tax'], ['total', 'ok'], ['tax', 'ng'], ['ok', 'ok1'], ['ng', 'ng1']],
  },
  friendGate: {
    summary: 'InternalsVisibleTo で Bakery.Check を友達に選ぶと、Bakery.Check だけが internal の物を使えます。友達でない Bakery.Shop からは、これまで通り見えません。',
    rows: [
      [{ id: 'prices', label: 'Bakery.Prices', detail: 'InternalsVisibleTo(\n"Bakery.Check")', code: true, tone: 'reference' }],
      [{ id: 'check', label: 'Bakery.Check', detail: '友達', code: true }, { id: 'shop', label: 'Bakery.Shop', detail: '友達ではない', code: true }],
      [{ id: 'check1', label: 'internal も使える', tone: 'success' }, { id: 'shop1', label: 'public だけ使える', tone: 'warning' }],
    ],
    edges: [['prices', 'check'], ['prices', 'shop'], ['check', 'check1'], ['shop', 'shop1']],
  },
  friendCheck: {
    summary: '確かめるアプリは、public の Total と、internal の WithTax の両方を呼べます。150 円を 3 個で 486 円、100 円は 108 円、99 円は 1 円未満を切り捨てて 106 円です。',
    rows: [
      [{ id: 'check', label: 'Bakery.Check', code: true, tone: 'reference' }],
      [{ id: 'total', label: 'Total(150, 3)', detail: 'public', code: true }, { id: 'a', label: 'WithTax(100)', detail: 'internal', code: true }, { id: 'b', label: 'WithTax(99)', detail: 'internal', code: true }],
      [{ id: 'total1', label: '486', code: true, tone: 'success' }, { id: 'a1', label: '108', code: true, tone: 'success' }, { id: 'b1', label: '106', detail: '106.92 を切り捨て', tone: 'success' }],
    ],
    edges: [['check', 'total'], ['check', 'a'], ['check', 'b'], ['total', 'total1'], ['a', 'a1'], ['b', 'b1']],
  },
  strongName: {
    summary: '強い名前は、名前と版の番号に、作った人の鍵から作った印を加えた名前です。同じ名前の別のアセンブリと取り違えないための物で、悪い人から守る仕組みではありません。',
    rows: [
      [{ id: 'name', label: '名前', detail: 'Bakery.Prices', code: true }, { id: 'ver', label: '版の番号', detail: '1.0.0.0', code: true }, { id: 'key', label: '鍵から作った印', detail: '鍵の番号と署名' }],
      [{ id: 'strong', label: '強い名前', detail: '取り違えない', tone: 'value' }],
      [{ id: 'not', label: '守る仕組みではない', detail: '区別するための物', tone: 'warning' }],
    ],
    edges: [['name', 'strong'], ['ver', 'strong'], ['key', 'strong'], ['strong', 'not']],
  },
  strongNameRules: {
    summary: '見せる側に強い名前があるなら、友達にも強い名前が要り、InternalsVisibleTo には友達の公開鍵を省略せずに書きます。公開鍵を短くしたトークンや、版の番号は書きません。',
    rows: [
      [{ id: 'ask', label: '見せる側に強い名前がある？' }],
      [{ id: 'no', label: 'ない' }, { id: 'yes', label: 'ある' }],
      [{ id: 'no1', label: '名前だけ', detail: '"Bakery.Check"', code: true, tone: 'success' }, { id: 'yes1', label: '公開鍵を省略せずに', detail: 'PublicKey=0024…', code: true, tone: 'warning' }],
      [{ id: 'none', label: '—' }, { id: 'yes2', label: 'トークン・版は書かない', tone: 'danger' }],
    ],
    edges: [['ask', 'no'], ['ask', 'yes'], ['no', 'no1'], ['yes', 'yes1'], ['no1', 'none'], ['yes1', 'yes2']],
  },
  defaultVersions: {
    summary: 'LangVersion を書かないとき、C# の版は TargetFramework で決まります。net8.0 は C# 12、net9.0 は C# 13、net10.0 は C# 14 です。',
    rows: [
      [{ id: 'tf', label: 'TargetFramework', detail: 'LangVersion なし', code: true, tone: 'reference' }],
      [{ id: 'n8', label: 'net8.0', code: true }, { id: 'n9', label: 'net9.0', code: true }, { id: 'n10', label: 'net10.0', code: true }],
      [{ id: 'c12', label: 'C# 12', tone: 'value' }, { id: 'c13', label: 'C# 13', tone: 'value' }, { id: 'c14', label: 'C# 14', detail: 'field を書ける', tone: 'success' }],
    ],
    edges: [['tf', 'n8'], ['tf', 'n9'], ['tf', 'n10'], ['n8', 'c12'], ['n9', 'c13'], ['n10', 'c14']],
  },
  twoDials: {
    summary: '2 つの設定は、別々の物を決めます。TargetFramework はビルドで使う標準の部品と動作対象の .NET を、LangVersion はコンパイラが読める C# の書き方を決めます。',
    rows: [
      [{ id: 'tf', label: 'TargetFramework', code: true, tone: 'reference' }, { id: 'lv', label: 'LangVersion', code: true, tone: 'reference' }],
      [{ id: 'tf1', label: '決める物', detail: '標準の部品と\n動作対象の .NET' }, { id: 'lv1', label: '決める物', detail: '読める書き方' }],
      [{ id: 'tf2', label: '例', detail: 'Lock 型があるか', code: false, tone: 'value' }, { id: 'lv2', label: '例', detail: 'field を書けるか', tone: 'value' }],
      [{ id: 'tf3', label: '上げると', detail: '部品が増える', tone: 'success' }, { id: 'lv3', label: '上げても', detail: '部品は増えない', tone: 'warning' }],
    ],
    edges: [['tf', 'tf1'], ['lv', 'lv1'], ['tf1', 'tf2'], ['lv1', 'lv2'], ['tf2', 'tf3'], ['lv2', 'lv3']],
  },
  noNewParts: {
    summary: '手元の .NET SDK 10.0.405 で、サポート外の net8.0 と LangVersion 14 を試すと、field はコンパイルできても、.NET 9 の部品の Lock 型はありませんでした。net9.0 にすれば、LangVersion を書かなくても Lock を使えます。',
    rows: [
      [{ id: 'a', label: 'net8.0 + LangVersion 14', code: true }, { id: 'b', label: 'net9.0', code: true }],
      [{ id: 'a1', label: 'field', detail: '書ける(サポート外)', tone: 'warning' }, { id: 'b1', label: 'field', detail: '書けない(C# 13)', tone: 'warning' }],
      [{ id: 'a2', label: 'new Lock()', detail: 'CS0246', code: true, tone: 'danger' }, { id: 'b2', label: 'new Lock()', detail: '使える', code: true, tone: 'success' }],
    ],
    edges: [['a', 'a1'], ['b', 'b1'], ['a1', 'a2'], ['b1', 'b2']],
  },
  defineIf: {
    summary: 'TRIAL の記号があるので、#if TRIAL から #else までの行が残り、#else から #endif までの行はコンパイルされません。残った行で、注文は 3 個までになります。',
    rows: [
      [{ id: 'def', label: '#define TRIAL', code: true, tone: 'reference' }],
      [{ id: 'if', label: '#if TRIAL の側', detail: 'お試し版・3 個' }, { id: 'else', label: '#else の側', detail: '製品版・100 個' }],
      [{ id: 'if1', label: '残る', detail: 'コンパイルされる', tone: 'success' }, { id: 'else1', label: '消える', detail: 'コンパイルされない', tone: 'danger' }],
      [{ id: 'out', label: '表示', detail: 'お試し版です\n注文は 3 個まで', tone: 'value' }],
    ],
    edges: [['def', 'if'], ['def', 'else'], ['if', 'if1'], ['else', 'else1'], ['if1', 'out']],
  },
  ifVsHashIf: {
    summary: 'if 文は、両方の行をコンパイラが確かめ、実行するときにどちらを通るかを選びます。#if は、コンパイルの前に選び、選ばれた行だけがコンパイルされます。',
    rows: [
      [{ id: 'if', label: 'if 文', code: false }, { id: 'hash', label: '#if', code: true }],
      [{ id: 'if1', label: '選ぶ時', detail: '実行するとき' }, { id: 'hash1', label: '選ぶ時', detail: 'コンパイルの前' }],
      [{ id: 'if2', label: '両方の行を確かめる', detail: 'コンパイラが', tone: 'value' }, { id: 'hash2', label: '選ばれた行だけ', detail: 'コンパイルされる', tone: 'value' }],
      [{ id: 'if3', label: '切り替えるには', detail: '値を変えて実行', tone: 'success' }, { id: 'hash3', label: '切り替えるには', detail: 'ビルドし直す', tone: 'warning' }],
    ],
    edges: [['if', 'if1'], ['hash', 'hash1'], ['if1', 'if2'], ['hash1', 'hash2'], ['if2', 'if3'], ['hash2', 'hash3']],
  },
  builtInSymbols: {
    summary: '自分で #define を書かなくても、記号が作られることがあります。SDK の既定の設定では、DEBUG はビルドの構成から、NET9_0_OR_GREATER などは TargetFramework から作られます。',
    rows: [
      [{ id: 'own', label: '自分で書く', detail: '#define TRIAL', code: true }, { id: 'conf', label: 'ビルドの構成', detail: 'Debug / Release' }, { id: 'tf', label: 'TargetFramework', code: true }],
      [{ id: 'own1', label: 'TRIAL', code: true, tone: 'value' }, { id: 'conf1', label: 'DEBUG', detail: 'Debug のときだけ', code: true, tone: 'value' }, { id: 'tf1', label: 'NET9_0_OR_GREATER', detail: 'net9.0 以上', code: true, tone: 'value' }],
    ],
    edges: [['own', 'own1'], ['conf', 'conf1'], ['tf', 'tf1']],
  },
  debugRelease: {
    summary: 'dotnet run は、何も指定しなければ Debug の構成で、SDK の既定の設定では DEBUG の記号があります。-c Release を付けると Release の構成になり、DEBUG はありません。',
    rows: [
      [{ id: 'a', label: 'dotnet run', code: true }, { id: 'b', label: 'dotnet run -c Release', code: true }],
      [{ id: 'a1', label: 'Debug の構成', detail: 'DEBUG あり', tone: 'value' }, { id: 'b1', label: 'Release の構成', detail: 'DEBUG なし', tone: 'value' }],
      [{ id: 'a2', label: '途中の値も表示', tone: 'success' }, { id: 'b2', label: '結果だけ表示', tone: 'success' }],
    ],
    edges: [['a', 'a1'], ['b', 'b1'], ['a1', 'a2'], ['b1', 'b2']],
  },
  frameworkSymbols: {
    summary: 'SDK の既定の設定では、NET9_0_OR_GREATER は、TargetFramework が net9.0 以上のときにあります。net10.0 では Lock 型で鍵を作り、net8.0 では object で鍵を作ります。',
    rows: [
      [{ id: 'q', label: 'NET9_0_OR_GREATER がある？', code: false }],
      [{ id: 'n10', label: 'net10.0', detail: 'ある', code: true }, { id: 'n8', label: 'net8.0', detail: 'ない', code: true }],
      [{ id: 'n101', label: 'Lock 型で鍵を作る', tone: 'success' }, { id: 'n81', label: 'object で鍵を作る', tone: 'success' }],
    ],
    edges: [['q', 'n10'], ['q', 'n8'], ['n10', 'n101'], ['n8', 'n81']],
  },
  pragmaRisk: {
    summary: '警告を止めても、間違いは消えません。止めた範囲で本当の間違いが起きても、知らされなくなります。まずコードを直し、止めるなら番号と狭い範囲と理由を書きます。',
    rows: [
      [{ id: 'warn', label: '警告が出た', tone: 'reference' }],
      [{ id: 'fix', label: 'コードを直す' }, { id: 'hide', label: '#pragma で止める', code: false }],
      [{ id: 'fix1', label: '知らせが消える', detail: '間違いもなくなる', tone: 'success' }, { id: 'hide1', label: '知らせだけ消える', detail: '次の間違いも見えない', tone: 'danger' }],
    ],
    edges: [['warn', 'fix'], ['warn', 'hide'], ['fix', 'fix1'], ['hide', 'hide1']],
  },
  docTags: {
    summary: 'XML ドキュメントコメントでは、summary に何をするか、param に引数ごとの意味、returns に返す値を書きます。',
    rows: [
      [{ id: 'method', label: 'Total(int price, int count)', code: true, tone: 'reference' }],
      [{ id: 'summary', label: '<summary>', detail: '何をするか', code: true }, { id: 'param', label: '<param>', detail: '引数の意味', code: true }, { id: 'returns', label: '<returns>', detail: '返す値', code: true }],
      [{ id: 'show', label: 'エディターに表示される', detail: '動きは変わらない', tone: 'success' }],
    ],
    edges: [['method', 'summary'], ['method', 'param'], ['method', 'returns'], ['summary', 'show'], ['param', 'show'], ['returns', 'show']],
  },
  docFile: {
    summary: 'GenerateDocumentationFile を書いてビルドすると、Bakery.Prices.dll の隣に、説明をまとめた Bakery.Prices.xml ができます。/// の説明を書いた物が入ります。説明を書けば、internal の物も入ります。',
    rows: [
      [{ id: 'src', label: 'PriceBook.cs', detail: '/// の説明', code: true, tone: 'reference' }],
      [{ id: 'build', label: 'dotnet build', detail: 'GenerateDocumentationFile', code: true }],
      [{ id: 'dll', label: 'Bakery.Prices.dll', detail: 'プログラム', code: true, tone: 'value' }, { id: 'xml', label: 'Bakery.Prices.xml', detail: '説明', code: true, tone: 'value' }],
    ],
    edges: [['src', 'build'], ['build', 'dll'], ['build', 'xml']],
  },
  docWarnings: {
    summary: '説明のファイルを作る設定では、説明の書き漏れや書き間違いが警告になります。外から見える型やメンバーに説明がないと CS1591、ない引数を書くと CS1572、param を一部の引数にだけ書くと CS1573 です。param を 1 つも書かないときは、CS1573 は出ません。',
    rows: [
      [{ id: 'on', label: 'GenerateDocumentationFile', code: true, tone: 'reference' }],
      [{ id: 'miss', label: '外から見える物に', detail: '説明がない' }, { id: 'wrong', label: 'ない引数を書いた' }, { id: 'part', label: '<param> を一部だけ', code: true }],
      [{ id: 'miss1', label: 'CS1591', tone: 'warning' }, { id: 'wrong1', label: 'CS1572', tone: 'warning' }, { id: 'part1', label: 'CS1573', detail: '1 つも書かなければ出ない', tone: 'warning' }],
    ],
    edges: [['on', 'miss'], ['on', 'wrong'], ['on', 'part'], ['miss', 'miss1'], ['wrong', 'wrong1'], ['part', 'part1']],
  },
  reuseLibrary: {
    summary: '値段の計算をクラスライブラリに分けると、注文を受ける画面を含めずに、計算だけを共有しやすくなります。この例では、注文アプリの Bakery.Shop も、確かめるアプリの Bakery.Check も、同じ PriceBook の Total を使います。',
    rows: [
      [{ id: 'lib', label: 'Bakery.Prices', detail: '値段の計算', code: true, tone: 'reference' }],
      [{ id: 'shop', label: '注文アプリ', detail: 'Bakery.Shop', code: true }, { id: 'check', label: '確かめるアプリ', detail: 'Bakery.Check', code: true }],
      [{ id: 'same', label: '同じ計算を呼ぶ', detail: 'PriceBook.Total', code: true, tone: 'success' }],
      [{ id: 'noui', label: '画面は含まない', detail: '計算だけを共有する' }],
    ],
    edges: [['lib', 'shop'], ['lib', 'check'], ['shop', 'same'], ['check', 'same'], ['same', 'noui']],
  },
  compileItems: {
    summary: 'プロジェクトのフォルダー以下の .cs は、全部そのプロジェクトに入ります。リポジトリのパン屋では、確かめるアプリの下に prices/ があるので、確かめる側の .csproj には Program.cs だけを入れると書きました。',
    rows: [
      [{ id: 'dir', label: 'bakery/', detail: '確かめるアプリのフォルダー', code: true, tone: 'reference' }],
      [{ id: 'program', label: 'Program.cs', code: true }, { id: 'prices', label: 'prices/*.cs', detail: '別のプロジェクトの物', code: true }],
      [{ id: 'all', label: 'ふつうは両方が入る', detail: '同じ型が 2 度できる', tone: 'danger' }],
      [{ id: 'only', label: 'Program.cs だけと書く', detail: 'EnableDefaultCompileItems', code: true, tone: 'success' }],
    ],
    edges: [['dir', 'program'], ['dir', 'prices'], ['program', 'all'], ['prices', 'all'], ['all', 'only']],
  },
  assemblyPlace: {
    summary: 'アセンブリに付ける属性は、ファイルの中の置き場所が決まっています。using の後、名前空間や型の宣言より前に書きます。',
    rows: [
      [{ id: 'using', label: 'using', detail: 'System.Runtime.\nCompilerServices', code: true }],
      [{ id: 'attr', label: '[assembly: …]', detail: 'アセンブリ全体に付ける', code: true, tone: 'value' }],
      [{ id: 'decl', label: 'namespace や class', detail: '型の宣言', code: true }],
    ],
    edges: [['using', 'attr'], ['attr', 'decl']],
  },
  latestRisk: {
    summary: 'LangVersion に latest と書くと、そのパソコンに入っているコンパイラの一番新しい版になります。入っている SDK がパソコンごとに違うと、同じコードでも使われる版が変わり、ビルドの結果がそろいません。',
    rows: [
      [{ id: 'latest', label: '<LangVersion>latest', code: true, tone: 'reference' }],
      [{ id: 'a', label: '自分のパソコン', detail: '新しい SDK' }, { id: 'b', label: '一緒に作る人', detail: '古い SDK' }],
      [{ id: 'a1', label: '新しい版で読む', tone: 'value' }, { id: 'b1', label: '古い版で読む', tone: 'value' }],
      [{ id: 'diff', label: '片方だけエラーになる', detail: 'ビルドがそろわない', tone: 'danger' }],
    ],
    edges: [['latest', 'a'], ['latest', 'b'], ['a', 'a1'], ['b', 'b1'], ['a1', 'diff'], ['b1', 'diff']],
  },
  defineFirst: {
    summary: '#define は、ファイルの中でコードより前に書きます。コードの後に書くと、エラー CS1032 になります。',
    rows: [
      [{ id: 'ok', label: '先に #define', detail: 'その後にコード', code: false }, { id: 'ng', label: '先にコード', detail: 'その後に #define', code: false }],
      [{ id: 'ok1', label: 'コンパイルできる', tone: 'success' }, { id: 'ng1', label: 'CS1032', detail: 'コードの後には書けない', tone: 'danger' }],
    ],
    edges: [['ok', 'ok1'], ['ng', 'ng1']],
  },
  regionFold: {
    summary: '#region から #endregion までは、エディターで 1 行に折りたためます。折りたたんでも、コンパイルされる中身は同じです。',
    rows: [
      [{ id: 'src', label: '#region 値段の表', detail: 'bread と milk', code: true, tone: 'reference' }],
      [{ id: 'fold', label: 'エディター', detail: '1 行に折りたたむ' }, { id: 'build', label: 'コンパイラ', detail: '目印を読み飛ばす' }],
      [{ id: 'fold1', label: '長いファイルが読みやすい', tone: 'success' }, { id: 'build1', label: '動きは変わらない', tone: 'value' }],
    ],
    edges: [['src', 'fold'], ['src', 'build'], ['fold', 'fold1'], ['build', 'build1']],
  },
  browserSymbols: {
    summary: '手元の dotnet run では DEBUG や .NET の版の記号がありますが、このサイトのブラウザ実行にはありません。同じコードでも、ブラウザでは #else の側が残ります。',
    rows: [
      [{ id: 'local', label: '手元の dotnet run', code: false }, { id: 'web', label: 'このサイトの実行', code: false }],
      [{ id: 'local1', label: 'DEBUG あり', detail: 'NET10_0 なども', tone: 'value' }, { id: 'web1', label: '記号なし', tone: 'warning' }],
      [{ id: 'local2', label: '#if DEBUG の側', tone: 'success' }, { id: 'web2', label: '#else の側', tone: 'warning' }],
    ],
    edges: [['local', 'local1'], ['web', 'web1'], ['local1', 'local2'], ['web1', 'web2']],
  },
  friendUse: {
    summary: '友達に選んでよいのは、一緒に直せるプロジェクトです。確かめるためのプロジェクトなら友達にします。別のアプリに使わせたい物は、友達にせず public の入口を用意します。',
    rows: [
      [{ id: 'q', label: 'internal を使わせたい相手は？', tone: 'reference' }],
      [{ id: 'check', label: '確かめるプロジェクト', detail: '一緒に直せる' }, { id: 'other', label: '別のアプリ', detail: '別の人が作る' }],
      [{ id: 'check1', label: '友達にする', detail: 'InternalsVisibleTo', code: true, tone: 'success' }, { id: 'other1', label: 'public の入口を作る', tone: 'warning' }],
    ],
    edges: [['q', 'check'], ['q', 'other'], ['check', 'check1'], ['other', 'other1']],
  },
  versionMatch: {
    summary: '新しい文法を使いたいときの選び方です。TargetFramework を上げれば、C# の版も部品もそろって上がります。LangVersion だけを上げる組み合わせは、サポートされません。',
    rows: [
      [{ id: 'want', label: '新しい文法を使いたい', tone: 'reference' }],
      [{ id: 'tf', label: 'TargetFramework を上げる', code: false }, { id: 'lv', label: 'LangVersion だけ上げる', code: false }],
      [{ id: 'tf1', label: '版と部品がそろう', detail: 'サポートされる', tone: 'success' }, { id: 'lv1', label: '部品は古いまま', detail: 'サポートされない', tone: 'danger' }],
    ],
    edges: [['want', 'tf'], ['want', 'lv'], ['tf', 'tf1'], ['lv', 'lv1']],
  },
  warningVsError: {
    summary: 'エラーがあると、コンパイルは失敗してプログラムができません。警告は、プログラムはできますが、間違いかもしれない所を知らせます。',
    rows: [
      [{ id: 'err', label: 'エラー', detail: 'CS1032 など' }, { id: 'warn', label: '警告', detail: 'CS0219 など' }],
      [{ id: 'err1', label: 'プログラムができない', tone: 'danger' }, { id: 'warn1', label: 'プログラムはできる', tone: 'warning' }],
      [{ id: 'err2', label: '直さないと動かせない' }, { id: 'warn2', label: '間違いかもしれない所の知らせ' }],
    ],
    edges: [['err', 'err1'], ['warn', 'warn1'], ['err1', 'err2'], ['warn1', 'warn2']],
  },
  directiveKinds: {
    summary: 'このページで使ったディレクティブの仲間です。#if と #define は残す行を、#region は折りたたむ範囲を、#pragma warning は知らせる警告を、#nullable は null の確かめを決めます。',
    rows: [
      [{ id: 'all', label: '# で始まる指示の行', tone: 'reference' }],
      [{ id: 'if', label: '#if・#define', code: true }, { id: 'region', label: '#region', code: true }, { id: 'pragma', label: '#pragma warning', code: true }, { id: 'nullable', label: '#nullable', code: true }],
      [{ id: 'if1', label: '残す行', tone: 'value' }, { id: 'region1', label: '折りたたむ', tone: 'value' }, { id: 'pragma1', label: '警告', tone: 'value' }, { id: 'nullable1', label: 'null の確かめ', tone: 'value' }],
    ],
    edges: [['all', 'if'], ['all', 'region'], ['all', 'pragma'], ['all', 'nullable'], ['if', 'if1'], ['region', 'region1'], ['pragma', 'pragma1'], ['nullable', 'nullable1']],
  },
  docAudience: {
    summary: '// のコメントは、コードを読む人に、なぜそう書いたかを伝えます。/// の説明は、メソッドを使う人に、何をして何を返すかを伝え、エディターにも表示されます。',
    rows: [
      [{ id: 'line', label: '//', code: true }, { id: 'doc', label: '///', code: true }],
      [{ id: 'line1', label: '読む相手', detail: 'コードを読む人' }, { id: 'doc1', label: '読む相手', detail: 'メソッドを使う人' }],
      [{ id: 'line2', label: '書くこと', detail: 'なぜそう書いたか', tone: 'value' }, { id: 'doc2', label: '書くこと', detail: '何をして何を返すか', tone: 'value' }],
      [{ id: 'line3', label: 'コードの中だけ' }, { id: 'doc3', label: 'エディターにも出る', tone: 'success' }],
    ],
    edges: [['line', 'line1'], ['doc', 'doc1'], ['line1', 'line2'], ['doc1', 'doc2'], ['line2', 'line3'], ['doc2', 'doc3']],
  },
  csprojSettings: {
    summary: 'このページで .csproj に書いた設定です。ProjectReference でつなぎ、TargetFramework と LangVersion で版を決め、InternalsVisibleTo で見せる相手を選び、GenerateDocumentationFile で説明のファイルを作ります。',
    rows: [
      [{ id: 'csproj', label: '.csproj', code: true, tone: 'reference' }],
      [{ id: 'ref', label: 'ProjectReference', detail: 'つなぐ', code: true }, { id: 'tf', label: 'TargetFramework', detail: '部品と .NET', code: true }, { id: 'lv', label: 'LangVersion', detail: 'C# の版', code: true }],
      [{ id: 'ivt', label: 'InternalsVisibleTo', detail: '見せる相手', code: true }, { id: 'doc', label: 'GenerateDocumentationFile', detail: '説明のファイル', code: true }],
    ],
    edges: [['csproj', 'ref'], ['csproj', 'tf'], ['csproj', 'lv']],
  },
  trialCases: {
    summary: '演習 1 の答え方です。同じ Order を、TRIAL がある 1 回目はお試し版、ない 2 回目は製品版として採点します。お試し版では 1・2・3 個を受け付け、4 個以上は 3 個までと表示します。製品版では、11 個でも int.MaxValue 個でも受け付けます。',
    rows: [
      [{ id: 'q', label: 'TRIAL がある？', code: false, tone: 'reference' }],
      [{ id: 'trial', label: 'ある: 1 回目', detail: 'お試し版' }, { id: 'full', label: 'ない: 2 回目', detail: '製品版' }],
      [{ id: 'small', label: '3 個以下', detail: '受け付け', tone: 'success' }, { id: 'big', label: '4 個以上', detail: '3 個まで', tone: 'warning' }, { id: 'any', label: '何個でも', detail: '受け付け', tone: 'success' }],
      [{ id: 'small1', label: '確かめる個数', detail: '1・2・3' }, { id: 'big1', label: '確かめる個数', detail: '4・11・\n2147483647' }, { id: 'any1', label: '確かめる個数', detail: '6 つとも\n上限を残さない', tone: 'warning' }],
    ],
    edges: [['q', 'trial'], ['q', 'full'], ['trial', 'small'], ['trial', 'big'], ['full', 'any'], ['small', 'small1'], ['big', 'big1'], ['any', 'any1']],
  },
  restoreSettings: {
    summary: 'restore は、警告を必ず知らせる状態にするのではなく、プロジェクトの警告設定に戻します。設定で知らせる警告なら、また知らされます。設定で止めている警告なら、restore の後も止まったままです。',
    rows: [
      [{ id: 'restore', label: '#pragma warning restore CS0219', code: true, tone: 'reference' }],
      [{ id: 'on', label: '設定で知らせる', detail: 'ふつうの設定' }, { id: 'off', label: '設定で止めている', detail: 'プロジェクトで止めた' }],
      [{ id: 'on1', label: 'また知らされる', tone: 'warning' }, { id: 'off1', label: '止まったまま', tone: 'value' }],
    ],
    edges: [['restore', 'on'], ['restore', 'off'], ['on', 'on1'], ['off', 'off1']],
  },
  productLimit: {
    summary: '演習 1 の [TRIAL なし] の下で、製品版に上限が残っていないかを見る行です。上限を書かなければ、11 個も 2147483647 個も受け付けます。お試し版の 3 を 10 に変えただけの答えは、10 個までは受け付けますが、11 個の行で断ってしまい、不合格になります。',
    rows: [
      [{ id: 'q', label: '製品版の Order', detail: '#else の側', code: false, tone: 'reference' }],
      [{ id: 'none', label: '上限を書かない', detail: 'tooMany = false', code: false }, { id: 'ten', label: '上限 10 を残す', detail: 'count > 10', code: false }],
      [{ id: 'none1', label: '11 個も受け付け', detail: '合格', tone: 'success' }, { id: 'ten1', label: '11 個で断る', detail: '不合格', tone: 'danger' }],
    ],
    edges: [['q', 'none'], ['q', 'ten'], ['none', 'none1'], ['ten', 'ten1']],
  },
  olderLangVersion: {
    summary: 'net10.0 に LangVersion 12 を書くと、使える部品は .NET 10 のままで、読める書き方だけが C# 12 までになります。Lock 型は使えますが、C# 14 の field は CS9202 のエラーになります。',
    rows: [
      [{ id: 'set', label: 'net10.0 + LangVersion 12', code: true, tone: 'reference' }],
      [{ id: 'parts', label: '標準の部品', detail: '.NET 10 のまま' }, { id: 'syntax', label: '読める書き方', detail: 'C# 12 まで' }],
      [{ id: 'lock', label: 'new Lock()', detail: '使える', tone: 'success' }, { id: 'field', label: 'field', detail: 'CS9202', code: true, tone: 'danger' }],
    ],
    edges: [['set', 'parts'], ['set', 'syntax'], ['parts', 'lock'], ['syntax', 'field']],
  },
  supportRange: {
    summary: 'LangVersion で選ぶ版と、サポートされるかの関係です。選んだ .NET の既定の版か、それより古い版はサポートされます。既定より新しい版はサポートされず、手元の SDK で通っても、使わない方が安全です。',
    rows: [
      [{ id: 'q', label: 'LangVersion の版は？', detail: '既定と比べる', tone: 'reference' }],
      [{ id: 'old', label: '既定より古い', detail: 'net10.0 + 12' }, { id: 'same', label: '既定と同じ', detail: '書かない' }, { id: 'new', label: '既定より新しい', detail: 'net8.0 + 14' }],
      [{ id: 'old1', label: 'サポートされる', tone: 'success' }, { id: 'same1', label: 'サポートされる', tone: 'success' }, { id: 'new1', label: 'サポートされない', detail: '通っても使わない', tone: 'danger' }],
    ],
    edges: [['q', 'old'], ['q', 'same'], ['q', 'new'], ['old', 'old1'], ['same', 'same1'], ['new', 'new1']],
  },
  docInternal: {
    summary: 'XML のファイルに入るかは、/// の説明を書いたかで決まります。public の Total も、説明を書いた internal の物も入ります。説明のない internal の WithTax は入らず、警告も出ません。説明のない public の物は、CS1591 で知らされます。',
    rows: [
      [{ id: 'q', label: '/// の説明を書いた？', tone: 'reference' }],
      [{ id: 'yes', label: '書いた' }, { id: 'no', label: '書いていない' }],
      [{ id: 'pub', label: 'public の Total', detail: 'XML に入る', tone: 'success' }, { id: 'int', label: 'internal の物', detail: 'XML に入る', tone: 'success' }, { id: 'tax', label: 'internal の WithTax', detail: '入らない・警告なし' }, { id: 'pub2', label: 'public の物', detail: 'CS1591', tone: 'warning' }],
    ],
    edges: [['q', 'yes'], ['q', 'no'], ['yes', 'pub'], ['yes', 'int'], ['no', 'tax'], ['no', 'pub2']],
  },
  paramCases: {
    summary: 'param の書き方と CS1573 の関係です。全部の引数に param を書けば警告は出ません。一部だけ書くと、残りの引数に CS1573 が出ます。1 つも書かなければ、CS1573 は出ません。',
    rows: [
      [{ id: 'm', label: 'Total(int price, int count)', code: true, tone: 'reference' }],
      [{ id: 'all', label: '全部に <param>', code: true }, { id: 'part', label: 'price だけ', code: true }, { id: 'none', label: '1 つも書かない', code: false }],
      [{ id: 'all1', label: '警告なし', tone: 'success' }, { id: 'part1', label: 'CS1573', detail: 'count に出る', tone: 'warning' }, { id: 'none1', label: 'CS1573 は出ない', tone: 'value' }],
    ],
    edges: [['m', 'all'], ['m', 'part'], ['m', 'none'], ['all', 'all1'], ['part', 'part1'], ['none', 'none1']],
  },
  twoGraders: {
    summary: '演習 1 の採点の仕方です。書いたコードを、先頭に #define TRIAL を足して 1 回、何も足さずにもう 1 回動かします。2 回の出力を見出し付きでつなぎ、期待される出力と比べます。両方の版で、期待どおりに動くかを確かめます。',
    rows: [
      [{ id: 'order', label: '書いた Order', detail: '#if TRIAL … #else', code: true, tone: 'reference' }],
      [{ id: 'ex1', label: '1 回目', detail: '#define TRIAL を足す' }, { id: 'ex2', label: '2 回目', detail: '何も足さない' }],
      [{ id: 'ex11', label: '[TRIAL あり]', detail: 'お試し版の行が残る', tone: 'value' }, { id: 'ex21', label: '[TRIAL なし]', detail: '製品版の行が残る', tone: 'value' }],
      [{ id: 'both', label: 'つないで比べる', detail: '両方が合えば合格', tone: 'success' }],
    ],
    edges: [['order', 'ex1'], ['order', 'ex2'], ['ex1', 'ex11'], ['ex2', 'ex21'], ['ex11', 'both'], ['ex21', 'both']],
  },
  versionCases: {
    summary: '演習 2 の答え方です。C# の版は、LangVersion を書いたらその版、書かなければ TargetFramework の既定の版です。Lock 型があるかは、TargetFramework だけで決まります。',
    rows: [
      [{ id: 'in', label: 'framework と langVersion', code: false, tone: 'reference' }],
      [{ id: 'cs', label: 'C# の版', detail: 'langVersion ?? 既定' }, { id: 'lock', label: 'Lock があるか', detail: 'framework だけ' }],
      [{ id: 'cs1', label: 'field は 14 以上', tone: 'value' }, { id: 'lock1', label: 'net9.0 と net10.0', code: false, tone: 'value' }],
    ],
    edges: [['in', 'cs'], ['in', 'lock'], ['cs', 'cs1'], ['lock', 'lock1']],
  },
} satisfies Record<string, ConceptDiagram>;

export const memoryDiagrams = {
  pageSteps: {
    summary: 'このページの進み方です。GC の世代と大きな物の置き場を知り、ファイナライザーと Dispose(bool) で片付けを書きます。弱い参照、構造体の並べ方、ボックス化の避け方へ進みます。',
    rows: [
      [{ id: 'gc', label: 'GC の動き方', detail: '世代と LOH', tone: 'reference' }],
      [{ id: 'fin', label: 'ファイナライザー', detail: '時期の約束がない' }, { id: 'disp', label: 'Dispose(bool)', detail: '継承される片付け', code: true }],
      [{ id: 'weak', label: '弱い参照', tone: 'value' }, { id: 'layout', label: '並べ方', tone: 'value' }, { id: 'box', label: 'ボックス化', tone: 'value' }],
    ],
    edges: [['gc', 'fin'], ['gc', 'disp'], ['fin', 'weak'], ['disp', 'weak'], ['disp', 'layout'], ['disp', 'box']],
  },
  whyCare: {
    summary: 'GC に任せきりで困る場面と、このページで使う道具の組です。大きな配列は LOH、継承される片付けは Dispose(bool)、作り直せる物は弱い参照、外へ渡す形は StructLayout、写しの箱はジェネリックで扱います。',
    rows: [
      [{ id: 'big', label: '大きな配列' }, { id: 'inh', label: '継承と片付け' }, { id: 'cache', label: '作り直せる物' }],
      [{ id: 'big1', label: 'LOH', tone: 'value' }, { id: 'inh1', label: 'Dispose(bool)', code: true, tone: 'value' }, { id: 'cache1', label: 'WeakReference', code: true, tone: 'value' }],
      [{ id: 'out', label: '外へ渡す形' }, { id: 'copy', label: '写しの箱' }],
      [{ id: 'out1', label: 'StructLayout', code: true, tone: 'value' }, { id: 'copy1', label: 'ジェネリック', detail: 'IEquatable<T>', code: false, tone: 'value' }],
    ],
    edges: [['big', 'big1'], ['inh', 'inh1'], ['cache', 'cache1'], ['out', 'out1'], ['copy', 'copy1']],
  },
  generations: {
    summary: '新しく作った物は世代 0 です。片付けで残ると世代 1、さらに残ると世代 2 に上がります。GC は世代 0 を一番よく調べ、世代 2 はたまにしか調べません。',
    rows: [
      [{ id: 'new', label: 'new で作る', code: false, tone: 'reference' }],
      [{ id: 'g0', label: '世代 0', detail: 'よく調べる', tone: 'value' }],
      [{ id: 'g1', label: '世代 1', detail: '1 回残った', tone: 'value' }],
      [{ id: 'g2', label: '世代 2', detail: 'たまに調べる', tone: 'value' }],
    ],
    edges: [['new', 'g0'], ['g0', 'g1'], ['g1', 'g2']],
  },
  lohShelf: {
    summary: '64 ビット .NET 10 の既定設定での置き場です。ふつうの大きさの物は世代 0 から始まり、片付けのときに必要に応じて寄せられます。管理する分も含めて 85,000 バイト以上の物は LOH という別の置き場に置かれ、動かす手間を省くため、ふつうは寄せません。',
    rows: [
      [{ id: 'obj', label: '作ったオブジェクト', detail: '64 ビット .NET 10 の既定設定', tone: 'reference' }],
      [{ id: 'small', label: 'ふつうの大きさ' }, { id: 'large', label: '85,000 バイト以上', detail: '管理する分も含む' }],
      [{ id: 'small1', label: '世代 0 から', detail: '必要に応じて寄せる', tone: 'value' }, { id: 'large1', label: 'LOH', detail: 'ふつうは寄せない', tone: 'warning' }],
    ],
    edges: [['obj', 'small'], ['obj', 'large'], ['small', 'small1'], ['large', 'large1']],
  },
  lohLine: {
    summary: '手元の 64 ビット .NET 10 の既定設定では、byte を 84,975 個の配列は世代 0、84,976 個の配列は LOH に置かれて世代 2 と表示されました。84,976 個に、配列を管理する 24 バイトを足すと、ちょうど 85,000 バイトです。',
    rows: [
      [{ id: 'a', label: 'new byte[84_975]', code: true }, { id: 'b', label: 'new byte[84_976]', code: true }],
      [{ id: 'a1', label: 'ふつうの置き場', detail: '世代 0', tone: 'success' }, { id: 'b1', label: 'LOH', detail: '世代 2', tone: 'warning' }],
    ],
    edges: [['a', 'a1'], ['b', 'b1']],
  },
  lohReuse: {
    summary: '85,000 バイトは、配列を管理する分も含めた、オブジェクト全体の大きさの境目です。byte の配列は 84,976 個から LOH でした。境目は DOTNET_GCLOHThreshold などの設定で変えられ、.NET 自身がもっと小さい物を置くこともあります。',
    rows: [
      [{ id: 'line', label: '85,000 バイト', detail: 'オブジェクト全体', tone: 'reference' }],
      [{ id: 'head', label: '管理する分を含む', detail: '84,976 個から' }, { id: 'conf', label: '設定', detail: 'DOTNET_GC\nLOHThreshold', code: true }, { id: 'rt', label: '.NET 自身', detail: '小さい物も置く' }],
      [{ id: 'reuse', label: '大きな配列は使い回す', detail: '世代 2 の片付けを減らす', tone: 'success' }],
    ],
    edges: [['line', 'head'], ['line', 'conf'], ['line', 'rt'], ['head', 'reuse'], ['conf', 'reuse'], ['rt', 'reuse']],
  },
  finalizerExit: {
    summary: 'Ticket は、作ってすぐ使われなくなります。この通常設定での実行例では、GC が動く前にプログラムが終わりました。.NET 5 以降では、プロセスの終了をきっかけにファイナライザーを呼ばないので、最後の行だけが表示されます。途中で自動の片付けが入ると、変わることがあります。',
    rows: [
      [{ id: 'lend', label: 'Lend()', detail: 'Ticket を作って捨てる', code: true, tone: 'reference' }],
      [{ id: 'last', label: '最後の行を表示', tone: 'success' }],
      [{ id: 'end', label: 'プログラムが終わる', detail: 'GC はまだ動いていない' }],
      [{ id: 'fin', label: 'ファイナライザー', detail: '終了をきっかけには\n呼ばれない', tone: 'danger' }],
    ],
    edges: [['lend', 'last'], ['last', 'end'], ['end', 'fin']],
  },
  finalizerQueue: {
    summary: 'GC.Collect で GC を動かすと、ファイナライザーを持つ Ticket は待ち行列に入ります。GC.WaitForPendingFinalizers がファイナライザーの終わりを待つので、最後の行より先に表示されます。通常設定での実行例で、途中で自動の片付けが入ると変わることがあります。',
    rows: [
      [{ id: 'collect', label: 'GC.Collect()', code: true, tone: 'reference' }],
      [{ id: 'queue', label: '待ち行列に入る', detail: 'まだメモリは返さない' }],
      [{ id: 'wait', label: 'GC.WaitForPendingFinalizers()', detail: '終わるまで待つ', code: true }],
      [{ id: 'fin', label: 'ファイナライザー', detail: '表示する', tone: 'success' }, { id: 'last', label: '最後の行', tone: 'success' }],
    ],
    edges: [['collect', 'queue'], ['queue', 'wait'], ['wait', 'fin'], ['wait', 'last']],
  },
  finalizerPromises: {
    summary: 'ファイナライザーについて約束されないことです。呼ばれる時期、オブジェクトの間の順番、呼ばれるスレッドは決まりません。メモリは、ファイナライザーが終わった後、その物を調べる片付けで回収されるので、少なくとも 2 回の片付けが要ります。',
    rows: [
      [{ id: 'fin', label: 'ファイナライザー', detail: '~Ticket()', code: true, tone: 'reference' }],
      [{ id: 'when', label: '時期', detail: '決まらない' }, { id: 'order', label: '順番', detail: '決まらない' }, { id: 'thread', label: 'スレッド', detail: '決まらない' }],
      [{ id: 'cost', label: 'メモリを返すまで', detail: '2 回以上の片付け', tone: 'danger' }],
    ],
    edges: [['fin', 'when'], ['fin', 'order'], ['fin', 'thread'], ['when', 'cost'], ['order', 'cost'], ['thread', 'cost']],
  },
  twoDoors: {
    summary: '片付けの入口は 2 つです。Dispose() からは disposing が true で、ファイナライザーからは false で、同じ Dispose(bool) に入ります。',
    rows: [
      [{ id: 'dispose', label: 'Dispose()', detail: '自分で頼んだ', code: true }, { id: 'fin', label: '~Shelf()', detail: 'GC が呼んだ', code: true }],
      [{ id: 't', label: 'disposing = true', code: true, tone: 'success' }, { id: 'f', label: 'disposing = false', code: true, tone: 'warning' }],
      [{ id: 'one', label: 'Dispose(bool disposing)', detail: '片付けを 1 か所に', code: true, tone: 'value' }],
    ],
    edges: [['dispose', 't'], ['fin', 'f'], ['t', 'one'], ['f', 'one']],
  },
  disposingRules: {
    summary: 'disposing が true のときだけ、持っている .NET のオブジェクトを Dispose します。外の物を返すことと、片付けたことを覚えることは、どちらのときも行います。',
    rows: [
      [{ id: 'q', label: 'disposing は？', code: false, tone: 'reference' }],
      [{ id: 't', label: 'true', code: true }, { id: 'f', label: 'false', code: true }],
      [{ id: 't1', label: '.NET の物を Dispose', tone: 'success' }, { id: 'f1', label: '.NET の物に触らない', tone: 'danger' }],
      [{ id: 'both', label: '外の物を返す・片付け済みを覚える', detail: 'どちらのときも', tone: 'value' }],
    ],
    edges: [['q', 't'], ['q', 'f'], ['t', 't1'], ['f', 'f1'], ['t1', 'both'], ['f1', 'both']],
  },
  derivedOrder: {
    summary: '派生クラスは Dispose(bool) を override し、自分の分を片付けてから、最後に base.Dispose(disposing) で基底クラスの片付けを続けます。IDisposable は書き直しません。',
    rows: [
      [{ id: 'own', label: '自分の分を片付ける', detail: 'Drawer', code: false, tone: 'reference' }],
      [{ id: 'base', label: 'base.Dispose(disposing)', detail: '最後に呼ぶ', code: true, tone: 'value' }],
      [{ id: 'shelf', label: '基底の分を片付ける', detail: 'Shelf', tone: 'success' }],
    ],
    edges: [['own', 'base'], ['base', 'shelf']],
  },
  whichShape: {
    summary: '片付けの書き方は、別々の 2 つの問いで決めます。1 つ目は継承できるかで、できるなら protected virtual の Dispose(bool) を用意し、sealed なら基本形の Dispose で足ります。2 つ目は .NET の外の物を直接持つかで、持つなら、ファイナライザーを書く前に、まず SafeHandle を検討します。',
    rows: [
      [{ id: 'q1', label: '問い 1', detail: '継承できる？', tone: 'reference' }, { id: 'q2', label: '問い 2', detail: '外の物を直接持つ？', tone: 'reference' }],
      [{ id: 'yes1', label: 'はい' }, { id: 'no1', label: 'いいえ', detail: 'sealed', code: true }, { id: 'yes2', label: 'はい' }, { id: 'no2', label: 'いいえ' }],
      [{ id: 'bool', label: 'protected virtual', detail: 'Dispose(bool)', code: true, tone: 'success' }, { id: 'basic', label: '基本形の', detail: 'Dispose', code: true, tone: 'success' }, { id: 'safe', label: 'まず', detail: 'SafeHandle', code: true, tone: 'warning' }, { id: 'nofin', label: 'ファイナライザーは', detail: '書かない', tone: 'success' }],
    ],
    edges: [['q1', 'yes1'], ['q1', 'no1'], ['q2', 'yes2'], ['q2', 'no2'], ['yes1', 'bool'], ['no1', 'basic'], ['yes2', 'safe'], ['no2', 'nofin']],
  },
  strongWeak: {
    summary: 'ふつうの変数 forest は絵を強く指し、WeakReference は弱く指します。この例では、最後の GC.KeepAlive まで forest が絵を強く指し続けるので、GC は絵を片付けず、TryGetTarget で取り出せます。',
    rows: [
      [{ id: 'forest', label: 'forest', detail: '強く指す', code: true }, { id: 'weak', label: 'weak', detail: '弱く指す', code: true }],
      [{ id: 'pic', label: 'Picture("森")', code: true, tone: 'value' }],
      [{ id: 'ok', label: 'TryGetTarget は true', detail: '手元にある: 森', code: false, tone: 'success' }],
    ],
    edges: [['forest', 'pic'], ['weak', 'pic'], ['pic', 'ok']],
  },
  weakLost: {
    summary: 'Remember を抜けると、絵を強く指す変数がなくなります。弱い参照だけが残った絵は、GC が片付けてよいので、手元の Collect の後は TryGetTarget が false を返しました。通常設定での実行例で、途中で自動の片付けが入ると変わることがあります。',
    rows: [
      [{ id: 'before', label: 'Collect 前', detail: '絵はまだある' }, { id: 'after', label: 'Collect 後', detail: '絵は片付けられた' }],
      [{ id: 'b1', label: 'TryGetTarget', detail: 'True', code: true, tone: 'success' }, { id: 'a1', label: 'TryGetTarget', detail: 'False', code: true, tone: 'warning' }],
      [{ id: 'use', label: '取り出して使う' }, { id: 'make', label: '作り直す', tone: 'value' }],
    ],
    edges: [['before', 'b1'], ['after', 'a1'], ['b1', 'use'], ['a1', 'make']],
  },
  weakWhen: {
    summary: '弱い参照が合うのは、大きく、作り直すのに時間がかかり、なくなっても作り直せる物です。小さな物には使わず、メモリの使い方の決まりの代わりにもしません。',
    rows: [
      [{ id: 'q', label: '弱く覚える？', tone: 'reference' }],
      [{ id: 'big', label: '大きく、作り直せる', detail: '読み込んだ絵' }, { id: 'small', label: '小さな物' }, { id: 'must', label: 'なくなると困る物' }],
      [{ id: 'big1', label: '合う', tone: 'success' }, { id: 'small1', label: '手間のほうが大きい', tone: 'danger' }, { id: 'must1', label: 'ふつうの変数で持つ', tone: 'warning' }],
    ],
    edges: [['q', 'big'], ['q', 'small'], ['q', 'must'], ['big', 'big1'], ['small', 'small1'], ['must', 'must1']],
  },
  layoutGaps: {
    summary: 'Order は byte、int、byte の順です。int を 4 の倍数の位置に置くので、byte の後に 3 バイトのすき間ができ、全体は 12 バイトになりました。',
    rows: [
      [{ id: 'k', label: 'Kind とすき間', detail: '1 + 3 バイト', tone: 'value' }, { id: 'c', label: 'Count', detail: '4 バイト', tone: 'value' }, { id: 'm', label: 'Mark とすき間', detail: '1 + 3 バイト', tone: 'value' }],
      [{ id: 'size', label: 'Order', detail: '12 バイト', code: true, tone: 'warning' }],
    ],
    edges: [['k', 'size'], ['c', 'size'], ['m', 'size']],
  },
  layoutKinds: {
    summary: '同じ 3 つの項目でも、並べ方で大きさが変わります。そのままの Order は 12 バイト、Pack = 1 で詰めた PackedOrder は 6 バイト、大きい項目を先にした SortedOrder は 8 バイトです。',
    rows: [
      [{ id: 'a', label: 'Order', detail: '書いた順', code: true }, { id: 'b', label: 'PackedOrder', detail: 'Pack = 1', code: true }, { id: 'c', label: 'SortedOrder', detail: 'int を先に', code: true }],
      [{ id: 'a1', label: '12 バイト', tone: 'warning' }, { id: 'b1', label: '6 バイト', tone: 'success' }, { id: 'c1', label: '8 バイト', tone: 'value' }],
    ],
    edges: [['a', 'a1'], ['b', 'b1'], ['c', 'c1']],
  },
  layoutWhen: {
    summary: '並べ方の選び方です。相手が並べ方を決めているなら、StructLayout で合わせます。決まりがないなら、大きい項目を先に書いてすき間を減らします。',
    rows: [
      [{ id: 'q', label: '相手が並べ方を決めている？', tone: 'reference' }],
      [{ id: 'yes', label: 'はい' }, { id: 'no', label: 'いいえ' }],
      [{ id: 'yes1', label: 'StructLayout で合わせる', detail: 'Pack・Explicit', code: false, tone: 'success' }, { id: 'no1', label: '大きい項目を先に書く', tone: 'success' }],
    ],
    edges: [['q', 'yes'], ['q', 'no'], ['yes', 'yes1'], ['no', 'no1']],
  },
  twoBoxes: {
    summary: 'object a = 5 と object b = 5 は、それぞれ別の箱を作ります。== は同じ箱かを比べるので False、Equals は中身を比べるので True です。',
    rows: [
      [{ id: 'a', label: 'a', code: true }, { id: 'b', label: 'b', code: true }],
      [{ id: 'boxa', label: '箱', detail: '5', tone: 'value' }, { id: 'boxb', label: '箱', detail: '5', tone: 'value' }],
      [{ id: 'eq', label: 'a == b', detail: 'False', code: true, tone: 'warning' }, { id: 'equals', label: 'a.Equals(b)', detail: 'True', code: true, tone: 'success' }],
    ],
    edges: [['a', 'boxa'], ['b', 'boxb'], ['boxa', 'eq'], ['boxb', 'eq'], ['boxa', 'equals'], ['boxb', 'equals']],
  },
  boxCopy: {
    summary: 'IStep step = counter で、counter の写しが箱に入ります。Step で増えるのは箱の中の写しなので、counter は 0 のまま、箱から取り出した写しは 2 です。',
    rows: [
      [{ id: 'counter', label: 'counter', detail: 'Count = 0', code: true }],
      [{ id: 'orig', label: 'counter.Count', detail: '0', code: true, tone: 'warning' }, { id: 'box', label: '箱の中の写し', detail: 'Step を 2 回', tone: 'value' }],
      [{ id: 'copy', label: '((Counter)step).Count', detail: '2', code: true, tone: 'success' }],
    ],
    edges: [['counter', 'orig'], ['counter', 'box'], ['box', 'copy']],
  },
  loopBoxes: {
    summary: 'foreach で要素を IStep の変数に入れると、要素ごとに写しの箱ができます。増えるのは箱の中だけで、配列の中の値は 0 のままです。',
    rows: [
      [{ id: 'arr', label: 'counters', detail: '[0, 0]', code: true, tone: 'reference' }],
      [{ id: 'b1', label: '箱 1', detail: '写しが 1' }, { id: 'b2', label: '箱 2', detail: '写しが 1' }],
      [{ id: 'gc', label: '箱は捨てられる', detail: 'GC の仕事が増える', tone: 'warning' }],
      [{ id: 'res', label: 'counters[0].Count', detail: '0', code: true, tone: 'warning' }],
    ],
    edges: [['arr', 'b1'], ['arr', 'b2'], ['b1', 'gc'], ['b2', 'gc'], ['gc', 'res']],
  },
  genericNoBox: {
    summary: 'where T : IStep の制約を付けた StepAll では、T のまま Step を呼ぶので、箱を作りません。配列の中の値そのものが増え、counters[0].Count は 1 になります。',
    rows: [
      [{ id: 'iface', label: 'IStep の変数で呼ぶ', code: false }, { id: 'gen', label: 'T のまま呼ぶ', detail: 'where T : IStep', code: true }],
      [{ id: 'iface1', label: '写しの箱ができる', tone: 'warning' }, { id: 'gen1', label: '箱はできない', tone: 'success' }],
      [{ id: 'iface2', label: '元は 0 のまま', detail: '箱に入れた: 0' }, { id: 'gen2', label: '元が増える', detail: '箱に入れない: 1' }],
    ],
    edges: [['iface', 'iface1'], ['gen', 'gen1'], ['iface1', 'iface2'], ['gen1', 'gen2']],
  },
  equatable: {
    summary: '比べ方を指定しない場合、List の Contains や HashSet は、要素を Equals で比べます。Equals(object) しかないと相手を箱に入れて渡し、IEquatable<T> の Equals(T) があれば、型のまま比べます。',
    rows: [
      [{ id: 'contains', label: 'Contains で比べる', detail: '比べ方を指定しない', code: false, tone: 'reference' }],
      [{ id: 'obj', label: 'Equals(object?) だけ', code: true }, { id: 'typed', label: 'IEquatable<Seat> あり', code: true }],
      [{ id: 'obj1', label: '比べるたびに箱', tone: 'danger' }, { id: 'typed1', label: 'Equals(Seat) で比べる', detail: '箱はいらない', code: false, tone: 'success' }],
    ],
    edges: [['contains', 'obj'], ['contains', 'typed'], ['obj', 'obj1'], ['typed', 'typed1']],
  },
  boxFinder: {
    summary: 'ボックス化が起きる所の見つけ方です。値の型を object やインターフェイスの変数に入れる所、Equals(object) で比べる所で起きます。ジェネリックの制約と IEquatable<T> で避けられます。',
    rows: [
      [{ id: 'obj', label: 'object に入れる', detail: 'object a = 5;', code: true }, { id: 'iface', label: 'インターフェイスに入れる', detail: 'IStep s = counter;', code: true }, { id: 'eq', label: 'object で比べる', detail: 'Equals(object?)', code: true }],
      [{ id: 'fix1', label: 'ジェネリックで型のまま', detail: 'where T : IStep', code: true, tone: 'success' }, { id: 'fix2', label: '型のまま比べる', detail: 'IEquatable<T>', code: true, tone: 'success' }],
    ],
    edges: [['obj', 'fix1'], ['iface', 'fix1'], ['eq', 'fix2']],
  },
  browserGc: {
    summary: 'このサイトのブラウザ実行は、手元の .NET とは別の仕組みで GC が動きます。世代の数も違うので、世代や GC を見る例は、手元の .NET 10 で動かします。',
    rows: [
      [{ id: 'local', label: '手元の .NET 10', code: false }, { id: 'web', label: 'このサイトの実行', code: false }],
      [{ id: 'local1', label: '世代 0・1・2 と LOH', tone: 'value' }, { id: 'web1', label: '別の仕組みの GC', detail: '世代の数が違う', tone: 'warning' }],
      [{ id: 'local2', label: '本文の出力になる', tone: 'success' }, { id: 'web2', label: '同じ出力にならない', tone: 'warning' }],
    ],
    edges: [['local', 'local1'], ['web', 'web1'], ['local1', 'local2'], ['web1', 'web2']],
  },
  keepAlive: {
    summary: 'GC は、変数を最後に使った所より後なら、その変数が指す物を片付けてよいと考えることがあります。GC.KeepAlive を最後に書くと、そこまで使っていると伝えられます。',
    rows: [
      [{ id: 'use', label: 'order を使う行', detail: 'GetGeneration', code: false }],
      [{ id: 'after', label: '最後に使った後', detail: '片付けてよいことがある', tone: 'warning' }],
      [{ id: 'keep', label: 'GC.KeepAlive(order)', detail: 'ここまで使うと伝える', code: true, tone: 'success' }],
    ],
    edges: [['use', 'after'], ['after', 'keep']],
  },
  finalizerVsDispose: {
    summary: 'Dispose は、使い終えた所で自分で呼ぶ片付けです。ファイナライザーは、呼び忘れたときに GC がいつか呼ぶかもしれない保険で、終わるときには呼ばれません。',
    rows: [
      [{ id: 'dispose', label: 'Dispose', code: true }, { id: 'fin', label: 'ファイナライザー' }],
      [{ id: 'd1', label: '呼ぶ人', detail: '自分(using)' }, { id: 'f1', label: '呼ぶ人', detail: 'GC' }],
      [{ id: 'd2', label: '時期', detail: '使い終えた所', tone: 'success' }, { id: 'f2', label: '時期', detail: '決まらない', tone: 'warning' }],
      [{ id: 'd3', label: '終わるとき', detail: '呼べる', tone: 'success' }, { id: 'f3', label: '終わるとき', detail: '呼ばれない', tone: 'danger' }],
    ],
    edges: [['dispose', 'd1'], ['fin', 'f1'], ['d1', 'd2'], ['f1', 'f2'], ['d2', 'd3'], ['f2', 'f3']],
  },
  safeHandle: {
    summary: 'OS のハンドルを自分で持つと、ファイナライザーを書き間違えやすくなります。SafeHandle に包めば、ハンドルを返す片付けを任せられます。',
    rows: [
      [{ id: 'handle', label: 'OS のハンドル', tone: 'reference' }],
      [{ id: 'own', label: '自分で持つ', detail: '~クラス名() を書く' }, { id: 'safe', label: 'SafeHandle に包む', code: false }],
      [{ id: 'own1', label: '書き間違えやすい', tone: 'danger' }, { id: 'safe1', label: '片付けを任せられる', tone: 'success' }],
    ],
    edges: [['handle', 'own'], ['handle', 'safe'], ['own', 'own1'], ['safe', 'safe1']],
  },
  suppressFinalize: {
    summary: 'Dispose で片付けた物に GC.SuppressFinalize を呼ぶと、ファイナライザーの待ち行列に入りません。ファイナライザーを待つ必要がなくなります。呼び忘れた物は、ファイナライザーが終わった後の片付けまで、メモリが返りません。',
    rows: [
      [{ id: 'with', label: 'SuppressFinalize あり', code: false }, { id: 'without', label: 'Dispose を呼び忘れた', code: false }],
      [{ id: 'with1', label: '待ち行列に入らない', tone: 'success' }, { id: 'without1', label: '待ち行列に入る', tone: 'warning' }],
      [{ id: 'with2', label: 'ファイナライザーを\n待つ必要がなくなる', tone: 'success' }, { id: 'without2', label: '少なくとも 2 回の片付け', tone: 'warning' }],
    ],
    edges: [['with', 'with1'], ['without', 'without1'], ['with1', 'with2'], ['without1', 'without2']],
  },
  layoutExplicit: {
    summary: 'LayoutKind.Explicit では、項目ごとに FieldOffset で置く位置を書きます。下の ExplicitOrder では、Kind を 0 バイト目、Mark を 1 バイト目、Count を 4 バイト目に置き、全体は 8 バイトになりました。',
    rows: [
      [{ id: 'k', label: 'Kind', detail: 'FieldOffset(0)', code: true }, { id: 'm', label: 'Mark', detail: 'FieldOffset(1)', code: true }, { id: 'c', label: 'Count', detail: 'FieldOffset(4)', code: true }],
      [{ id: 'all', label: '位置を自分で決める', detail: 'LayoutKind.Explicit', code: false, tone: 'value' }],
      [{ id: 'size', label: 'ExplicitOrder', detail: '8 バイト', code: true, tone: 'success' }],
    ],
    edges: [['k', 'all'], ['m', 'all'], ['c', 'all'], ['all', 'size']],
  },
  classLayout: {
    summary: '構造体は、何も書かなければ書いた順に並べる決まりです。クラスは、外と受け渡すときの並べ方が決まっていないので、外の関数へ渡すなら StructLayout を書きます。',
    rows: [
      [{ id: 'st', label: 'struct', code: true }, { id: 'cl', label: 'class', code: true }],
      [{ id: 'st1', label: '書かなければ', detail: '書いた順(Sequential)' }, { id: 'cl1', label: '書かなければ', detail: '並べ方が決まらない' }],
      [{ id: 'st2', label: '相手に合えばそのまま', tone: 'success' }, { id: 'cl2', label: 'StructLayout を書く', tone: 'warning' }],
    ],
    edges: [['st', 'st1'], ['cl', 'cl1'], ['st1', 'st2'], ['cl1', 'cl2']],
  },
  collectCost: {
    summary: 'GC.Collect を何度も呼ぶと、まだ使っている物が早く世代 2 に上がります。世代 2 はたまにしか調べないので、要らなくなった後も長く残りやすくなります。',
    rows: [
      [{ id: 'auto', label: 'GC に任せる', code: false }, { id: 'force', label: 'GC.Collect を何度も呼ぶ', code: false }],
      [{ id: 'auto1', label: '短く使う物は世代 0 で片付く', tone: 'success' }, { id: 'force1', label: '使い中の物が世代 2 へ', tone: 'warning' }],
      [{ id: 'auto2', label: '世代 2 は長く使う物だけ', tone: 'success' }, { id: 'force2', label: '要らなくなっても長く残る', tone: 'danger' }],
    ],
    edges: [['auto', 'auto1'], ['force', 'force1'], ['auto1', 'auto2'], ['force1', 'force2']],
  },
  disposeGuard: {
    summary: '片付けたかを bool の印で覚えておくと、2 回目の Dispose では何もしません。印がないと、同じ片付けが 2 回動きます。',
    rows: [
      [{ id: 'first', label: '1 回目の Dispose', code: false }, { id: 'second', label: '2 回目の Dispose', code: false }],
      [{ id: 'first1', label: '_disposed は false', code: false }, { id: 'second1', label: '_disposed は true', code: false }],
      [{ id: 'first2', label: '片付けて印を付ける', tone: 'success' }, { id: 'second2', label: 'すぐ return', tone: 'success' }],
    ],
    edges: [['first', 'first1'], ['second', 'second1'], ['first1', 'first2'], ['second1', 'second2']],
  },
  strongCache: {
    summary: '絵をふつうの辞書で覚えると、強く指し続けるので、GC は片付けられません。WeakReference で覚えると、ほかに使う人がいなくなった絵を GC が片付けられ、次に要るときに読み込み直します。',
    rows: [
      [{ id: 'strong', label: 'Dictionary<string, Picture>', code: true }, { id: 'weak', label: 'Dictionary<string,\nWeakReference<Picture>>', code: true }],
      [{ id: 'strong1', label: '絵を強く指し続ける' }, { id: 'weak1', label: '絵を弱く指す' }],
      [{ id: 'strong2', label: 'ずっと片付けられない', tone: 'danger' }, { id: 'weak2', label: '片付けられたら読み込み直す', tone: 'success' }],
    ],
    edges: [['strong', 'strong1'], ['weak', 'weak1'], ['strong1', 'strong2'], ['weak1', 'weak2']],
  },
  sampleRun: {
    summary: 'このページの出力は、手元の .NET 10 を通常の設定で動かした例です。自動の片付けは、プログラムが頼まなくても、途中で入ることがあります。入ると、世代の数や表示される行が、例と変わることがあります。',
    rows: [
      [{ id: 'run', label: '手元の .NET 10', detail: '通常の設定で動かす', tone: 'reference' }],
      [{ id: 'quiet', label: '途中で入らない' }, { id: 'auto', label: '途中で自動の片付け' }],
      [{ id: 'same', label: '例と同じ出力', tone: 'success' }, { id: 'diff', label: '例と違う行が出る', detail: '間違いではない', tone: 'value' }],
    ],
    edges: [['run', 'quiet'], ['run', 'auto'], ['quiet', 'same'], ['auto', 'diff']],
  },
  withoutKeepAlive: {
    summary: 'GC.KeepAlive(forest) の有無で変わることです。KeepAlive があれば、その行まで forest が絵を強く指すので、片付けられません。なければ、forest を最後に使った後は、もう強く指していない扱いになり、片付けられることがあります。',
    rows: [
      [{ id: 'last', label: 'forest を最後に使う', tone: 'reference' }],
      [{ id: 'keep', label: '後に GC.KeepAlive', code: true }, { id: 'none', label: '後に何もない' }],
      [{ id: 'keep1', label: 'その行まで残る', tone: 'success' }, { id: 'none1', label: '片付けられることがある', tone: 'warning' }],
    ],
    edges: [['last', 'keep'], ['last', 'none'], ['keep', 'keep1'], ['none', 'none1']],
  },
  lohThreshold: {
    summary: '64 ビット .NET 10 の既定設定で、byte の配列の大きさを足し算で見ます。84,975 個に管理する 24 バイトを足すと 84,999 バイトで世代 0、84,976 個では 85,000 バイトになり、LOH に置かれて世代 2 です。',
    rows: [
      [{ id: 'a', label: 'byte[84_975]', code: true }, { id: 'b', label: 'byte[84_976]', code: true }],
      [{ id: 'a1', label: '84,975 + 24', detail: '84,999 バイト' }, { id: 'b1', label: '84,976 + 24', detail: '85,000 バイト' }],
      [{ id: 'a2', label: '境目より小さい', detail: '世代 0', tone: 'success' }, { id: 'b2', label: '境目に届く', detail: 'LOH・世代 2', tone: 'warning' }],
    ],
    edges: [['a', 'a1'], ['b', 'b1'], ['a1', 'a2'], ['b1', 'b2']],
  },
  lohHex: {
    summary: 'DOTNET_GCLOHThreshold には、境目の大きさを 16 進数で書きます。186A0 は 10 進数の 100,000 なので、境目が既定の 85,000 バイトから 100,000 バイトに上がります。既定より大きい値だけを書けます。',
    rows: [
      [{ id: 'env', label: 'DOTNET_GCLOHThreshold=186A0', code: true, tone: 'reference' }],
      [{ id: 'hex', label: '16 進数の 186A0', detail: '10 進数で 100,000' }, { id: 'def', label: '既定の境目', detail: '85,000 バイト' }],
      [{ id: 'new', label: '新しい境目', detail: '100,000 バイト', tone: 'value' }],
      [{ id: 'arr', label: 'byte[90_000]', detail: '世代 0 のまま', code: true, tone: 'success' }],
    ],
    edges: [['env', 'hex'], ['env', 'def'], ['hex', 'new'], ['def', 'new'], ['new', 'arr']],
  },
  strongHoard: {
    summary: '演習 2 の採点では見分けられない書き方です。棚の WeakReference だけで覚えれば、ほかで使わなくなった絵を GC が片付けられます。別の List<Picture> にも強く持たせると、Forget の後の出力は同じでも、絵はいつまでも片付けられません。',
    rows: [
      [{ id: 'weak', label: '棚の WeakReference だけ', detail: '弱く指す' }, { id: 'list', label: '棚と List<Picture>', detail: '強くも指す' }],
      [{ id: 'weak1', label: 'Forget の後', detail: '読み込み直す' }, { id: 'list1', label: 'Forget の後', detail: '読み込み直す(同じ出力)' }],
      [{ id: 'weak2', label: '使わなくなった絵', detail: '片付けられる', tone: 'success' }, { id: 'list2', label: '使わなくなった絵', detail: '片付けられない', tone: 'danger' }],
    ],
    edges: [['weak', 'weak1'], ['list', 'list1'], ['weak1', 'weak2'], ['list1', 'list2']],
  },
  keepForest: {
    summary: 'weak.cs の流れです。forest が絵を作って強く指し、weak が同じ絵を弱く指します。TryGetTarget で取り出した後も、最後の GC.KeepAlive(forest) まで forest が強く指し続けるので、途中で片付けられません。',
    rows: [
      [{ id: 'make', label: 'var forest = new Picture("森")', code: true, tone: 'reference' }],
      [{ id: 'try', label: 'weak.TryGetTarget', detail: '手元にある: 森', code: true, tone: 'success' }],
      [{ id: 'keep', label: 'GC.KeepAlive(forest)', detail: 'ここまで強く指す', tone: 'value' }],
    ],
    edges: [['make', 'try'], ['try', 'keep']],
  },
  disposingShown: {
    summary: '演習 1 の基底クラスは、受け取った disposing を表示します。base.Dispose(disposing) なら C の行は False です。いつも base.Dispose(true) を渡すと、ファイナライザーの道なのに True と表示され、間違いが分かります。',
    rows: [
      [{ id: 'c', label: 'C: Dispose(false)', code: true, tone: 'reference' }],
      [{ id: 'pass', label: 'base.Dispose(disposing)', code: true }, { id: 'fixed', label: 'base.Dispose(true)', code: true }],
      [{ id: 'pass1', label: '棚の札: False', code: true, tone: 'success' }, { id: 'fixed1', label: '棚の札: True', detail: '期待と違う', tone: 'danger' }],
    ],
    edges: [['c', 'pass'], ['c', 'fixed'], ['pass', 'pass1'], ['fixed', 'fixed1']],
  },
  sameObject: {
    summary: '演習 2 で ReferenceEquals が確かめることです。1 回目の森は、Load が作った絵そのものです。使い回した森は前と同じ物そのものです。Forget の後に読み込み直した森も、Load が作った絵そのもので、古い森とは別の物、次に使い回す森とは同じ物です。写しを作ると、同じ物にはなりません。',
    rows: [
      [{ id: 'first', label: '1 回目の森', detail: 'keep[0]', code: true }, { id: 'again', label: '新しい森', detail: 'keep[3]', code: true }],
      [{ id: 'reuse', label: '使い回した森', detail: 'keep[1]', code: true }, { id: 'old', label: '古い森と比べる', detail: 'keep[0]', code: true }, { id: 'next', label: '次に使い回す森', detail: 'keep[4]', code: true }],
      [{ id: 'reuse1', label: 'True', tone: 'success' }, { id: 'old1', label: 'False', detail: '別の物', tone: 'value' }, { id: 'next1', label: 'True', tone: 'success' }],
    ],
    edges: [['first', 'reuse'], ['again', 'old'], ['again', 'next'], ['reuse', 'reuse1'], ['old', 'old1'], ['next', 'next1']],
  },
  hiddenBox: {
    summary: '演習 3 の採点で見分けられない書き方です。Row == other.Row は int のまま比べ、箱を作りません。object.Equals(Row, other.Row) は int を object として受け取るので箱を作りますが、Seat の Equals(object?) は呼ばないので、最後の行は 0 回のままです。',
    rows: [
      [{ id: 'eq', label: 'Row == other.Row', code: true }, { id: 'obj', label: 'object.Equals(Row, other.Row)', code: true }],
      [{ id: 'eq1', label: 'int のまま比べる', detail: '箱なし', tone: 'success' }, { id: 'obj1', label: 'int を箱に入れる', detail: '比べるたびに', tone: 'warning' }],
      [{ id: 'eq2', label: 'object 版の呼び出し', detail: '0 回' }, { id: 'obj2', label: 'object 版の呼び出し', detail: '0 回(見分けられない)', tone: 'warning' }],
    ],
    edges: [['eq', 'eq1'], ['obj', 'obj1'], ['eq1', 'eq2'], ['obj1', 'obj2']],
  },
  drawerCases: {
    summary: '演習 1 の 3 つの道です。using と Dispose では、メモ、鍵、棚の順に片付け、棚の札には True が出ます。2 回目の Dispose では何もしません。ファイナライザーと同じ道では、メモに触らず、鍵と棚だけを片付け、棚の札には False が出ます。この道も 2 回通り、2 回目は何もしません。',
    rows: [
      [{ id: 'a', label: 'A: using', code: false }, { id: 'b', label: 'B: Dispose 2 回', code: false }, { id: 'c', label: 'C: Dispose(false) 2 回', code: true }],
      [{ id: 'a1', label: 'メモ → 鍵 → 棚', detail: '棚の札: True', tone: 'success' }, { id: 'b1', label: '1 回目だけ片付ける', detail: '棚の札: True', tone: 'success' }, { id: 'c1', label: '1 回目だけ鍵 → 棚', detail: '棚の札: False', tone: 'warning' }],
    ],
    edges: [['a', 'a1'], ['b', 'b1'], ['c', 'c1']],
  },
  cacheCases: {
    summary: '演習 2 の Get の選び方です。棚に名前があり、絵がまだ残っていれば、その絵そのものを返して使い回します。名前がないときと、絵が片付けられていたときは、読み込んで覚え直します。',
    rows: [
      [{ id: 'get', label: 'Get(name)', code: true, tone: 'reference' }],
      [{ id: 'none', label: '棚に名前がない' }, { id: 'gone', label: '名前はあるが絵がない' }, { id: 'kept', label: '絵が残っている' }],
      [{ id: 'none1', label: '読み込む・覚える', tone: 'value' }, { id: 'gone1', label: '読み込む・覚え直す', tone: 'value' }, { id: 'kept1', label: '使い回す', detail: '同じ絵そのもの', tone: 'success' }],
    ],
    edges: [['get', 'none'], ['get', 'gone'], ['get', 'kept'], ['none', 'none1'], ['gone', 'gone1'], ['kept', 'kept1']],
  },
  seatCases: {
    summary: '演習 3 の比べ方です。列と番号の両方が等しいときだけ同じ座席です。3 列 4 番は予約済み、列と番号を入れ替えた 4 列 3 番や、番号だけ違う 3 列 2 番と 3 列 5 番、列だけ違う 2 列 4 番と 4 列 4 番は空きです。',
    rows: [
      [{ id: 'booked', label: '予約', detail: '1 列 2 番・3 列 4 番', tone: 'reference' }],
      [{ id: 'same', label: '3 列 4 番', detail: '両方が等しい' }, { id: 'swap', label: '4 列 3 番', detail: '入れ替え' }, { id: 'half', label: '3 列 2 番・5 番', detail: '番号だけ違う' }, { id: 'more', label: '2 列・4 列の 4 番', detail: '列だけ違う' }],
      [{ id: 'same1', label: '予約済み', tone: 'success' }, { id: 'swap1', label: '空き', tone: 'warning' }, { id: 'half1', label: '空き', tone: 'warning' }, { id: 'more1', label: '空き', tone: 'warning' }],
    ],
    edges: [['booked', 'same'], ['booked', 'swap'], ['booked', 'half'], ['booked', 'more'], ['same', 'same1'], ['swap', 'swap1'], ['half', 'half1'], ['more', 'more1']],
  },
} satisfies Record<string, ConceptDiagram>;

// 「式ツリーと dynamic」が発展の最後のページでなくなり、まとめの欄が 12 へ移ったので、絵の割合を戻すために足した図。
export const expressionExtraDiagrams = {
  compileOnce: {
    summary: 'Compile は呼ぶたびに新しい処理を作ります。くり返しの中で毎回呼ぶと、作る手間もくり返されます。1 回だけ呼んで変数に残せば、作った処理を使い回せます。',
    rows: [
      [{ id: 'loop', label: 'くり返しの中で', detail: 'tree.Compile()(price)', code: true }, { id: 'once', label: '先に 1 回だけ', detail: 'var check = tree.Compile();', code: true }],
      [{ id: 'loop1', label: '毎回、処理を作り直す', tone: 'warning' }, { id: 'once1', label: 'check(price) を呼ぶだけ', code: false, tone: 'success' }],
      [{ id: 'loop2', label: '作る手間がくり返される', tone: 'danger' }, { id: 'once2', label: '作る手間は 1 回', tone: 'success' }],
      [{ id: 'loop3', label: '結果は同じ', detail: '手間だけが違う' }, { id: 'once3', label: '結果は同じ', detail: '手間だけが違う' }],
    ],
    edges: [['loop', 'loop1'], ['once', 'once1'], ['loop1', 'loop2'], ['once1', 'once2'], ['loop2', 'loop3'], ['once2', 'once3']],
  },
} satisfies Record<string, ConceptDiagram>;
