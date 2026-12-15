int[][] to = [[1, 2], [3], [0, 1], [2], []];
int start = 0, goal = 3;
var queue = new Queue<int>();
var from = new Dictionary<int, int> { [start] = start };
queue.Enqueue(start);
while (queue.Count > 0)
{
    int v = queue.Dequeue();
    if (v == goal) break;
    foreach (int next in to[v])
    {
        if (from.ContainsKey(next)) continue;
        from[next] = v;
        queue.Enqueue(next);
    }
}
if (!from.ContainsKey(goal)) Console.WriteLine("経路なし");
else
{
    var path = new Stack<int>();
    for (int v = goal; v != start; v = from[v]) path.Push(v);
    path.Push(start);
    Console.WriteLine(string.Join(" → ", path));
}
