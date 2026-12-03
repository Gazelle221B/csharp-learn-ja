// Select だと「リストのリスト」になるが、SelectMany なら 1 本につながる
List<string[]> rows = [["a", "b"], ["c"], [], ["d", "e", "f"]];

var nested = rows.Select(r => r);
Console.WriteLine(nested.Count());

var flat = rows.SelectMany(r => r);
Console.WriteLine(string.Join(",", flat));

// 1 つの要素から複数を作る: 文を単語に分ける
string[] sentences = ["the quick fox", "jumps over"];
var words = sentences.SelectMany(s => s.Split(' '));
Console.WriteLine(string.Join("|", words));

// 2 つの列の組み合わせ(直積)
var pairs = new[] { 1, 2 }.SelectMany(x => new[] { 'a', 'b' }, (x, y) => $"{x}{y}");
Console.WriteLine(string.Join(" ", pairs));
