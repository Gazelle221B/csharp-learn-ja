// 3 文字の fig と ant は、元の並びでは fig が先にある
string[] words = ["banana", "fig", "cherry", "kiwi", "apple", "date", "pear", "ant"];

// TODO: 文字数の少ない順に並べ、同じ文字数ならアルファベット順にする
//       (文字の比べ方は StringComparer.Ordinal を使う)
IEnumerable<string> sorted = words;

// 確かめる側(書き換えない)
foreach (string w in sorted)
{
    Console.WriteLine(w);
}
