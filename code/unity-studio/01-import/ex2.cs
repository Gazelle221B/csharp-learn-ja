Compare("花瓶", [
    new("ファイルの設定", "Scale Factor", "1", "1"),
    new("プレハブ", "材料", "陶器", "陶器"),
    new("置いた物", "Scale", "1", "2"),
]);
Compare("照明", [
    new("ファイルの設定", "Scale Factor", "1", "10"),
    new("プレハブ", "材料", "真ちゅう", "真ちゅう"),
    new("置いた物", "Scale", "1", "0.1"),
]);
Compare("案内板", [
    new("プレハブ", "材料", "木", "木"),
]);

void Compare(string name, Row[] rows)
{
    Console.WriteLine(name);
    string first = "なし";
    foreach (Row row in rows)
    {
        if (row.A == row.B) continue;
        if (first == "なし") first = row.Layer;
        Console.WriteLine($"  {row.Item}: {row.A} と {row.B}");
    }
    Console.WriteLine($"  先に見る所: {first}");
}

record Row(string Layer, string Item, string A, string B);
