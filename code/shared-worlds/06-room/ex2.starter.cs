foreach (bool lost in new[] { false, true })
{
    var east = (Version: 1, Light: "青", Page: 1);
    var west = east;
    east = (2, "赤", 1);
    if (!lost) west = east;
    var north = east;
    // TODO: 北の入室時点で三者の一致を記録する
    bool before = false;

    east = (3, "赤", 2);
    // TODO: 西に差分を適用できるか判断し、無理なら全体を写す
    north = (3, north.Light, 2);
    // TODO: 更新後も三者を比べる
    bool after = false;
    Console.WriteLine($"欠落{lost} 入室時{before} 更新後{after}");
}
