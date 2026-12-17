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

// TODO 3: 次の行のコメントも外す(相手がいないときは正の数を返す)
// Console.WriteLine(list[0].CompareTo(null) > 0);

// TODO 1: IComparable<Word> を実装し、文字数の短い順にする
class Word(string text)
{
    public string Text { get; } = text;
}
