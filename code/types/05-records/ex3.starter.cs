var items = new List<Item>
{
    new("pen", 3),
    new("note", 2),
    new("pen", 5),
};

// TODO: 名前ごとの数量を合計して、「名前: 合計」の形で表示する(出現順)
//       ヒント: Dictionary<string, int> を使う

record Item(string Name, int Count);
