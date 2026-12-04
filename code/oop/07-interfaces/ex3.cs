List<string> words = ["banana", "fig", "cherry", "kiwi"];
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

class Word(string text) : IComparable<Word>
{
    public string Text { get; } = text;

    public int CompareTo(Word? other) =>
        other is null ? 1 : Text.Length.CompareTo(other.Text.Length);
}
