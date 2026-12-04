List<string> words = ["banana", "fig", "cherry", "kiwi"];
List<Word> list = [];
foreach (string word in words)
{
    list.Add(new Word(word));
}

// list.Sort();

foreach (Word w in list)
{
    Console.WriteLine(w.Text);
}

// TODO: IComparable<Word> を実装し、文字数の短い順にする。そのあと上の list.Sort(); のコメントを外す
class Word(string text)
{
    public string Text { get; } = text;
}
