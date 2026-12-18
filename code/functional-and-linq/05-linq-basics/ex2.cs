// 3 文字の fig と ant は、元の並びでは fig が先にある
string[] words = ["banana", "fig", "cherry", "kiwi", "apple", "date", "pear", "ant"];

IEnumerable<string> sorted = words.OrderBy(w => w.Length).ThenBy(w => w, StringComparer.Ordinal);

// 確かめる側(書き換えない)
foreach (string w in sorted)
{
    Console.WriteLine(w);
}
