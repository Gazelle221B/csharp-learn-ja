string[] songs = ["朝", "海", "星", "風", "雪", "月", "花"];

// 確かめる側(書き換えない)。最後のページは 1 曲だけで、その先のページは空になる。
// 飛ばす曲の数が int に収まらない、とても大きなページ番号も確かめる
Show(1, 3);
Show(2, 3);
Show(3, 3);
Show(4, 3);
Show(1, 4);
Show(2, 4);
Show(int.MaxValue, 4);

void Show(int page, int size)
{
    List<string> items = Page(songs, page, size);
    string text = items.Count == 0 ? "なし" : string.Join(",", items);
    Console.WriteLine($"{size} 曲ずつ {page} ページ目: {text}");
}

static List<string> Page(string[] items, int page, int size)
{
    long offset = (long)(page - 1) * size;
    if (offset >= items.Length) return [];
    return items.Skip((int)offset).Take(size).ToList();
}
