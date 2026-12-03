// 自作のコレクションを foreach で回せるようにする
var shelf = new Shelf();
shelf.Add("C# 入門");
shelf.Add("LINQ 入門");
shelf.Add("設計の本");

foreach (var title in shelf)
{
    Console.WriteLine(title);
}

// IEnumerable<T> を実装しているので、string.Join などにも渡せる
Console.WriteLine(string.Join(" | ", shelf));

class Shelf : IEnumerable<string>
{
    private readonly List<string> _books = [];

    public void Add(string title) => _books.Add(title);

    // yield return を使えば、列挙子を自分で書かなくて済む
    public IEnumerator<string> GetEnumerator()
    {
        foreach (var book in _books)
        {
            yield return book;
        }
    }

    // 古い非ジェネリックの IEnumerable 用。定型文として書く
    System.Collections.IEnumerator System.Collections.IEnumerable.GetEnumerator()
        => GetEnumerator();
}
