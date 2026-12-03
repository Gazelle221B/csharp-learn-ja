// 既存のメソッドの名前だけを書いて、デリゲートとして渡せる(メソッドグループ)
string[] words = ["apple", "kiwi", "banana"];

// ラムダ式で書いた場合と、メソッド名だけで書いた場合は同じ意味
Action<string> print1 = s => Console.WriteLine(s);
Action<string> print2 = Console.WriteLine;
print1("ラムダ式");
print2("メソッドグループ");

int[] lengths = Array.ConvertAll(words, Measure);
Console.WriteLine(string.Join(",", lengths));

Array.ForEach(words, Shout);

// 並べ替えの規則も、メソッドとして渡せる
Array.Sort(words, ByLength);
Console.WriteLine(string.Join(",", words));

static int Measure(string s) => s.Length;

static void Shout(string s) => Console.WriteLine(s.ToUpper() + "!");

static int ByLength(string x, string y) => x.Length.CompareTo(y.Length);
