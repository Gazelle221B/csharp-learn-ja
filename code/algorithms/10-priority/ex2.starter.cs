int[] scores = [7, 4, 7, 9, 8, 9, 5];
int k = 3;
var seen = new HashSet<int>();
var best = new PriorityQueue<int, int>();
foreach (int score in scores)
{
    // TODO: 初めての点だけ候補に入れる。
    if (best.Count > k)
    {
        // TODO: 境目の点を1件外す。
    }
}
while (best.Count > 0) Console.WriteLine(best.Dequeue());
