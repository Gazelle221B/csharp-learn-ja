int[][] to = [[1, 2], [3], [0, 1], [2], []];
var seen = new HashSet<int>();
Visit(0);
Console.WriteLine($"4へ行ける {seen.Contains(4)}");

void Visit(int v)
{
    if (!seen.Add(v)) return;
    Console.WriteLine(v);
    foreach (int next in to[v]) Visit(next);
}
