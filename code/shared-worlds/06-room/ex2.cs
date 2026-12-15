foreach (bool lost in new[] { false, true })
{
    var east = (Version: 1, Light: "青", Page: 1);
    var west = east;
    east = (2, "赤", 1);
    if (!lost) west = east;
    var north = east;
    bool before = east == west && east == north;

    east = (3, "赤", 2);
    if (west.Version == 2) west = (3, west.Light, 2);
    else west = east;
    north = (3, north.Light, 2);
    bool after = east == west && east == north;
    Console.WriteLine($"欠落{lost} 入室時{before} 更新後{after}");
}
