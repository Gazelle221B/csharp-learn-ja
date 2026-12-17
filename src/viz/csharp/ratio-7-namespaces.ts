import type { ConceptDiagram } from '../reference/concept-diagram';

export const namespaceDiagrams = {
  cart: {
    summary: 'block.cs の二つの商品が同じ cart に追加され、Total は価格 120 と 80 を順に足して 200 を返します。',
    rows: [
      [{ id: 'apple', label: 'apple が指す商品', detail: 'りんご / Price = 120' }, { id: 'orange', label: '次に作る商品', detail: 'みかん / Price = 80' }],
      [{ id: 'cart', label: 'cart の _items', detail: 'りんご → みかん' }],
      [{ id: 'zero', label: 'Total の開始', detail: 'total = 0' }],
      [{ id: 'first', label: '1 個目の価格を足す', detail: '0 + 120 → 120' }],
      [{ id: 'second', label: '2 個目の価格を足す', detail: '120 + 80 → 200' }],
      [{ id: 'out', label: '呼び出し元へ返して表示', detail: '200', tone: 'success' }],
    ],
    edges: [['apple', 'cart'], ['orange', 'cart'], ['cart', 'zero'], ['zero', 'first'], ['first', 'second'], ['second', 'out']],
  },
  fullName: {
    summary: '完全修飾名で作った pear も Product と同じ型で、商品の Name と型の FullName はそれぞれ別の内容を返します。',
    rows: [
      [{ id: 'short', label: '短い型名', detail: 'Product' }, { id: 'full', label: '完全修飾名', detail: 'Shop.Models.Product' }],
      [{ id: 'type', label: 'どちらも同じ型', detail: 'Shop.Models.Product' }],
      [{ id: 'pear', label: 'pear が指す商品', detail: 'Name = なし / Price = 150' }, { id: 'name', label: 'typeof(Product).FullName', detail: '型の住所を読む' }],
      [{ id: 'fruit', label: 'pear.Name の表示', detail: 'なし', tone: 'success' }, { id: 'address', label: '型の完全名の表示', detail: 'Shop.Models.Product', tone: 'success' }],
    ],
    edges: [['short', 'type'], ['full', 'type'], ['type', 'pear'], ['type', 'name'], ['pear', 'fruit'], ['name', 'address']],
  },
  fileScope: {
    summary: 'Models/Person.cs の先頭で指定した MyApp.Models は、その下の Person 全体へ適用され、Person の完全名が決まります。',
    rows: [
      [{ id: 'file', label: 'Models/Person.cs', detail: 'ファイルの先頭' }],
      [{ id: 'scope', label: 'namespace の指定', detail: 'MyApp.Models' }],
      [{ id: 'person', label: 'その下にある型', detail: 'Person' }],
      [{ id: 'member', label: 'Person が持つもの', detail: 'Name' }, { id: 'name', label: '型の完全名', detail: 'MyApp.Models.Person', tone: 'success' }],
    ],
    edges: [['file', 'scope'], ['scope', 'person'], ['person', 'member'], ['person', 'name']],
  },
  math: {
    summary: 'using static System.Math が Max と Abs の呼び先を Math の静的メソッドに結び、3 と 8 から 8、-5 から 5 が返ります。',
    rows: [
      [{ id: 'using', label: 'using static の指定', detail: 'System.Math' }],
      [{ id: 'max', label: 'Max(3, 8)', detail: 'Math.Max に届く' }, { id: 'abs', label: 'Abs(-5)', detail: 'Math.Abs に届く' }],
      [{ id: 'choose', label: '大きいほうを選ぶ', detail: '3 と 8 → 8' }, { id: 'positive', label: '0 からの大きさ', detail: '-5 → 5' }],
      [{ id: 'eight', label: '表示', detail: '8', tone: 'success' }, { id: 'five', label: '表示', detail: '5', tone: 'success' }],
    ],
    edges: [['using', 'max'], ['using', 'abs'], ['max', 'choose'], ['abs', 'positive'], ['choose', 'eight'], ['positive', 'five']],
  },
  aliases: {
    summary: 'using.cs の AlphaLogger と BetaLogger は別々の Logger を指すため、同じ Name の読み取りでも各クラスに対応した文字が表示されます。',
    rows: [
      [{ id: 'alpha', label: '別名 AlphaLogger', detail: 'Alpha.Logger' }, { id: 'beta', label: '別名 BetaLogger', detail: 'Beta.Logger' }],
      [{ id: 'a', label: 'new AlphaLogger()', detail: 'Alpha 側の物を作る' }, { id: 'b', label: 'new BetaLogger()', detail: 'Beta 側の物を作る' }],
      [{ id: 'nameA', label: 'Name を読む', detail: 'Alpha のロガー' }, { id: 'nameB', label: 'Name を読む', detail: 'Beta のロガー' }],
      [{ id: 'outA', label: '表示', detail: 'Alpha のロガー', tone: 'success' }, { id: 'outB', label: '表示', detail: 'Beta のロガー', tone: 'success' }],
    ],
    edges: [['alpha', 'a'], ['beta', 'b'], ['a', 'nameA'], ['b', 'nameB'], ['nameA', 'outA'], ['nameB', 'outB']],
  },
  point: {
    summary: 'Point と名付けた整数二つの組では、3 が X、4 が Y に入り、p.X と p.Y の読み取りが 3, 4 の表示につながります。',
    rows: [
      [{ id: 'pair', label: 'Point p に入れる組', detail: '(3, 4)' }],
      [{ id: 'x', label: 'p の X', detail: '3', tone: 'value' }, { id: 'y', label: 'p の Y', detail: '4', tone: 'value' }],
      [{ id: 'readX', label: 'p.X を読む', detail: '3' }, { id: 'readY', label: 'p.Y を読む', detail: '4' }],
      [{ id: 'out', label: '横に並べて表示', detail: '3, 4', tone: 'success' }],
    ],
    edges: [['pair', 'x'], ['pair', 'y'], ['x', 'readX'], ['y', 'readY'], ['readX', 'out'], ['readY', 'out']],
  },
  collision: {
    summary: 'Alpha と Beta の両方を取り込んで Logger とだけ書くと二つの候補が残り、型を一つに決められない段階で CS0104 になります。',
    rows: [
      [{ id: 'short', label: 'ファイルで使いたい名前', detail: 'Logger' }],
      [{ id: 'alpha', label: 'using Alpha の候補', detail: 'Alpha.Logger' }, { id: 'beta', label: 'using Beta の候補', detail: 'Beta.Logger' }],
      [{ id: 'ambiguous', label: '候補が二つ残る', detail: 'どちらの型か決まらない', tone: 'warning' }],
      [{ id: 'stop', label: '実行する前の確認で止まる', detail: 'CS0104', tone: 'warning' }],
    ],
    edges: [['short', 'alpha'], ['short', 'beta'], ['alpha', 'ambiguous'], ['beta', 'ambiguous'], ['ambiguous', 'stop']],
  },
  text: {
    summary: 'global using System.Text によって短く書ける StringBuilder の sb に ab、cd の順で文字が追加され、abcd が表示されます。',
    rows: [
      [{ id: 'using', label: '全ファイルへの指定', detail: 'global using System.Text' }],
      [{ id: 'builder', label: '短い名前で作る', detail: 'StringBuilder sb' }],
      [{ id: 'ab', label: 'Append("ab") の後', detail: 'ab' }],
      [{ id: 'cd', label: 'Append("cd") の後', detail: 'ab + cd → abcd' }],
      [{ id: 'out', label: '表示', detail: 'abcd', tone: 'success' }],
    ],
    edges: [['using', 'builder'], ['builder', 'ab'], ['ab', 'cd'], ['cd', 'out']],
  },
  product: {
    summary: '複数ファイルの例で Product の name と price はそれぞれ Name と Price へ渡り、Cart はその Price を使います。',
    rows: [
      [{ id: 'call', label: 'Program.cs で渡す値', detail: '"りんご", 120' }],
      [{ id: 'name', label: 'Product.cs の name', detail: 'りんご' }, { id: 'price', label: 'Product.cs の price', detail: '120' }],
      [{ id: 'nameValue', label: '商品が持つ Name', detail: 'りんご' }, { id: 'priceValue', label: '商品が持つ Price', detail: '120', tone: 'value' }],
      [{ id: 'cart', label: 'Cart.cs が読む値', detail: 'item.Price → 120' }],
    ],
    edges: [['call', 'name'], ['call', 'price'], ['name', 'nameValue'], ['price', 'priceValue'], ['priceValue', 'cart']],
  },
  calls: {
    summary: 'Program.cs の cart.Total() から Cart.cs へ処理が移り、りんごの価格 120 を足した後、戻り値が Program.cs の表示へ届きます。',
    rows: [
      [{ id: 'program', label: 'Program.cs', detail: 'cart.Add(りんご)' }],
      [{ id: 'add', label: 'Cart.cs の Add', detail: '_items に商品を追加' }],
      [{ id: 'call', label: 'Program.cs から呼ぶ', detail: 'cart.Total()' }],
      [{ id: 'sum', label: 'Cart.cs の Total', detail: '0 + item.Price → 120' }],
      [{ id: 'return', label: 'Program.cs へ戻る', detail: '戻り値 120' }],
      [{ id: 'out', label: 'Console.WriteLine', detail: '120', tone: 'success' }],
    ],
    edges: [['program', 'add'], ['add', 'call'], ['call', 'sum'], ['sum', 'return'], ['return', 'out']],
  },
  project: {
    summary: 'Shop.csproj のある場所で dotnet run を実行すると三つの .cs ファイルが同じプログラムに入り、Program.cs から他の二つの型を使えます。',
    rows: [
      [{ id: 'project', label: 'Shop.csproj のある場所', detail: 'dotnet run' }],
      [{ id: 'program', label: 'Program.cs', detail: '呼び出す指示' }, { id: 'product', label: 'Models/Product.cs', detail: '商品の型' }, { id: 'cart', label: 'Services/Cart.cs', detail: 'かごの型' }],
      [{ id: 'compile', label: '同じプロジェクトで訳す', detail: '三つのファイルを使う' }],
      [{ id: 'run', label: 'できたプログラムを動かす', detail: 'Program.cs の指示から開始' }],
      [{ id: 'out', label: '実行結果', detail: '120', tone: 'success' }],
    ],
    edges: [['project', 'program'], ['project', 'product'], ['project', 'cart'], ['program', 'compile'], ['product', 'compile'], ['cart', 'compile'], ['compile', 'run'], ['run', 'out']],
  },
  partial: {
    summary: 'partial.cs の二つの Report 宣言が一つの型になり、Print は同じ物の Title から月次を読んで表示します。',
    rows: [
      [{ id: 'data', label: '一つ目の Report 宣言', detail: 'title → Title' }, { id: 'print', label: '二つ目の Report 宣言', detail: 'Print()' }],
      [{ id: 'type', label: '一つに結合された Report', detail: 'Title と Print を持つ' }],
      [{ id: 'instance', label: 'new Report("月次")', detail: 'Title = 月次' }],
      [{ id: 'call', label: 'report.Print()', detail: '同じ物の Title を読む' }],
      [{ id: 'out', label: '表示', detail: 'レポート: 月次', tone: 'success' }],
    ],
    edges: [['data', 'type'], ['print', 'type'], ['type', 'instance'], ['instance', 'call'], ['call', 'out']],
  },
  shortNames: {
    summary: "短く書いた Pow は Math.Pow として、Pair は文字列と整数の組として読まれます。Pair の 2 つの値からは、どちらの順に渡しても同じ差 5 を求めます。",
    rows: [
      [{ id: "pow", label: "短く書いた呼び出し", detail: "Pow(2, 10)" }, { id: "pair", label: "短く書いた型", detail: "Pair apple\nPair orange" }],
      [{ id: "math", label: "using static System.Math", detail: "Math.Pow(2, 10) と同じ" }, { id: "alias", label: "using Pair = …", detail: "(string Key, int Value) と同じ" }],
      [{ id: "powOut", label: "表示", detail: "1024", tone: "success" }, { id: "pairOut", label: "表示", detail: "りんご=3\nみかん=8", tone: "success" }],
      [{ id: "gap", label: "どちらの順でも", detail: "差: 5", tone: "success" }],
    ],
    edges: [["pow", "math"], ["pair", "alias"], ["math", "powOut"], ["alias", "pairOut"], ["pairOut", "gap"]],
  },
} satisfies Record<string, ConceptDiagram>;
