int[] scores = [7, 4, 7, 9, 8, 9, 5];
int k = 3;
var seen = new HashSet<int>();
var best = new PriorityQueue<int, int>();
foreach (int score in scores)
{
    if (!seen.Add(score)) continue;
    best.Enqueue(score, score);
    if (best.Count > k) best.Dequeue();
}
while (best.Count > 0) Console.WriteLine(best.Dequeue());
