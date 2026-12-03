List<string> words = ["banana", "fig", "cherry", "kiwi"];
List<Word> list = [.. words.Select(w => new Word(w))];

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
