// 先頭・末尾・続けて並んだ所に、空文字列 "" がある。空白 1 文字の " " は空文字列ではない
string[] words = ["", "apple", "", "", "kiwi", " ", "banana", ""];

// 確かめる側(書き換えない)。[ ] で囲んで、" " も見えるようにする
foreach (string w in NonEmpty(words))
{
    Console.WriteLine($"[{w}]");
}

// 最初の 1 つを受け取ったら止める。止めたあとの所は、読まないはず
foreach (string w in NonEmpty(Unread()))
{
    Console.WriteLine($"最初: [{w}]");
    break;
}

// 3 つ目を読もうとすると、例外を投げる並び
static IEnumerable<string> Unread()
{
    yield return "";
    yield return "melon";
    throw new InvalidOperationException("止めたあとの所まで読んだ");
}

static IEnumerable<string> NonEmpty(IEnumerable<string> source)
{
    foreach (string w in source)
    {
        if (w != "") yield return w;
    }
}
