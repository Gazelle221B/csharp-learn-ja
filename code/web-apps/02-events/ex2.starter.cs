var counts = new Dictionary<int, int> { [7] = 2, [9] = 1 };
int selected = 7;
foreach (int id in new[] { 9, 7 })
{
    // TODO: 選んだ商品だけ1個増やす
    Console.WriteLine($"商品{id} {counts[id]}個");
}
