int[][] to = [[1], [0, 2, 3], [1], [1, 4], [3], []];
int[] hops = Enumerable.Repeat(-1, to.Length).ToArray();
var q = new Queue<int>();
hops[0] = 0;
q.Enqueue(0);
while (q.Count > 0)
{
    int v = q.Dequeue();
    foreach (int next in to[v])
    {
        if (hops[next] != -1) continue;
        hops[next] = hops[v] + 1;
        q.Enqueue(next);
    }
}
Console.WriteLine(string.Join(" ", hops));
