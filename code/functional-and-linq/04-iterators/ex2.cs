// 先頭・末尾・続けて並んだ所に、空文字列 "" がある。空白 1 文字の " " は空文字列ではない
string[] words = ["", "apple", "", "", "kiwi", " ", "banana", ""];

// 確かめる側(書き換えない)。[ ] で囲んで、" " も見えるようにする
foreach (string w in NonEmpty(words))
{
    Console.WriteLine($"[{w}]");
}

static IEnumerable<string> NonEmpty(string[] source)
{
    foreach (string w in source)
    {
        if (w != "") yield return w;
    }
}
