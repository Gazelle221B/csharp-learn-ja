string[] songs = ["朝", "海", "星", "風", "雪", "月", "花"];

// 確かめる側(書き換えない)。最後のページは 1 曲だけで、その先のページは空になる
Show(1, 3);
Show(2, 3);
Show(3, 3);
Show(4, 3);
Show(1, 4);
Show(2, 4);

void Show(int page, int size)
{
    List<string> items = Page(songs, page, size);
    string text = items.Count == 0 ? "なし" : string.Join(",", items);
    Console.WriteLine($"{size} 曲ずつ {page} ページ目: {text}");
}

static List<string> Page(string[] items, int page, int size)
{
    return items.Skip((page - 1) * size).Take(size).ToList();
}
