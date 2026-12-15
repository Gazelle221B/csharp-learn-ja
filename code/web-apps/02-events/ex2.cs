var counts = new Dictionary<int, int> { [7] = 2, [9] = 1 };
int selected = 7;
foreach (int id in new[] { 9, 7 })
{
    if (id == selected) counts[id]++;
    Console.WriteLine($"商品{id} {counts[id]}個");
}
