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
        // TODO: 未到達の隣だけに区間数を記録し、列へ入れる。
    }
}
Console.WriteLine(string.Join(" ", hops));
