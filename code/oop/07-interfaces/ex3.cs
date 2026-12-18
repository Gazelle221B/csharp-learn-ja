string[] words = ["banana", "fig", "cherries", "kiwi", "apple"];
List<Word> list = [];
foreach (string word in words)
{
    list.Add(new Word(word));
}

list.Sort();

foreach (Word w in list)
{
    Console.WriteLine(w.Text);
}

// 確かめる側(書き換えない)
IComparable<Word> first = list[0];      // IComparable<Word> 型の変数に入れられる
Console.WriteLine(first.CompareTo(null) > 0);    // 相手がいないときは、正の数を返す約束
IComparable<Word> cat = new Word("cat");    // これも IComparable<Word> 型の変数から呼ぶ
Console.WriteLine(cat.CompareTo(new Word("dog")) == 0);   // 同じ文字数なら 0
Console.WriteLine(cat.CompareTo(new Word("a")) > 0);      // 自分のほうが長ければ、正の数
Console.WriteLine(cat.CompareTo(new Word("apple")) < 0);  // 自分のほうが短ければ、負の数

class Word(string text) : IComparable<Word>
{
    public string Text { get; } = text;

    public int CompareTo(Word? other) =>
        other is null ? 1 : Text.Length.CompareTo(other.Text.Length);
}
