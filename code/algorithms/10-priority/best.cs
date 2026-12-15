int[] scores = [4, 8, 6, 2, 9, 7];
int k = 3;
var best = new PriorityQueue<int, int>();
foreach (int score in scores)
{
    best.Enqueue(score, score);
    if (best.Count > k) best.Dequeue();
    if (best.Count == k) Console.WriteLine($"境目 {best.Peek()}");
}
var result = new List<int>();
while (best.Count > 0) result.Add(best.Dequeue());
result.Reverse();
Console.WriteLine(string.Join(" ", result));
