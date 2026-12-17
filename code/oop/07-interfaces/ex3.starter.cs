string[] words = ["banana", "fig", "cherries", "kiwi", "apple"];
List<Word> list = [];
foreach (string word in words)
{
    list.Add(new Word(word));
}

// TODO 2: IComparable<Word> を実装したら、次の行のコメントを外す
// list.Sort();

foreach (Word w in list)
{
    Console.WriteLine(w.Text);
}

// TODO 3: 次の 4 行のコメントも外す。確かめる側なので、外したあとは書き換えない
// IComparable<Word> first = list[0];      // IComparable<Word> 型の変数に入れられる
// Console.WriteLine(first.CompareTo(null) > 0);    // 相手がいないときは、正の数を返す約束
// IComparable<Word> cat = new Word("cat");    // これも IComparable<Word> 型の変数から呼ぶ
// Console.WriteLine(cat.CompareTo(new Word("dog")) == 0);   // 同じ文字数なら 0

// TODO 1: IComparable<Word> を実装し、文字数の短い順にする
class Word(string text)
{
    public string Text { get; } = text;
}
