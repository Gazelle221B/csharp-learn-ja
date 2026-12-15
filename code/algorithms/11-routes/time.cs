(int To, int Minutes)[][] routes =
[
    [(1, 9), (2, 2)], [(3, 2)], [(0, 2), (1, 1)], [(2, 4)], []
];
int[] dist = Enumerable.Repeat(int.MaxValue, routes.Length).ToArray();
var queue = new PriorityQueue<int, int>();
dist[0] = 0;
queue.Enqueue(0, 0);
while (queue.TryDequeue(out int v, out int time))
{
    if (time != dist[v]) continue;
    foreach (var edge in routes[v])
    {
        int total = time + edge.Minutes;
        if (total >= dist[edge.To]) continue;
        dist[edge.To] = total;
        queue.Enqueue(edge.To, total);
    }
}
for (int v = 0; v < dist.Length; v++)
{
    string value = dist[v] == int.MaxValue ? "経路なし" : $"{dist[v]}分";
    Console.WriteLine($"{v} {value}");
}
