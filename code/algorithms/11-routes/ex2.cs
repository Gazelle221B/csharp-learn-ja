(int To, int Cost)[][] routes =
[
    [(1, 9), (2, 2)], [(3, 2)], [(0, 2), (1, 1)], [(2, 4)], []
];
int[] dist = Enumerable.Repeat(int.MaxValue, routes.Length).ToArray();
int[] from = Enumerable.Repeat(-1, routes.Length).ToArray();
var q = new PriorityQueue<int, int>();
dist[0] = 0;
q.Enqueue(0, 0);
while (q.TryDequeue(out int v, out int cost))
{
    if (cost != dist[v]) continue;
    foreach (var edge in routes[v])
    {
        int total = cost + edge.Cost;
        if (total >= dist[edge.To]) continue;
        dist[edge.To] = total;
        from[edge.To] = v;
        q.Enqueue(edge.To, total);
    }
}
foreach (int goal in new[] { 3, 4 })
{
    if (dist[goal] == int.MaxValue)
    {
        Console.WriteLine("経路なし");
        continue;
    }
    var path = new Stack<int>();
    for (int v = goal; v != -1; v = from[v]) path.Push(v);
    Console.WriteLine($"{string.Join(" → ", path)} / {dist[goal]}分");
}
