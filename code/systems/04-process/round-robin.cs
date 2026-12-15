const int Slice = 2;   // 1 回に続けて動ける時間
(string Name, int Need)[] jobs =
    [("動画変換", 5), ("メール", 2), ("表計算", 3)];

int[] left = [.. jobs.Select(job => job.Need)];
int[] first = [-1, -1, -1];   // 初めて動いた時刻
int[] done = new int[3];
var ready = new Queue<int>([0, 1, 2]);   // 順番待ちの列

int time = 0;
while (ready.Count > 0)
{
    int i = ready.Dequeue();
    if (first[i] < 0) first[i] = time;
    int run = Math.Min(Slice, left[i]);
    left[i] -= run;
    Console.WriteLine($"{time,2}〜{time + run,2}: {jobs[i].Name}");
    time += run;

    // 終わっていなければ、列の最後に並び直す
    if (left[i] > 0) ready.Enqueue(i);
    else done[i] = time;
}

for (int i = 0; i < jobs.Length; i++)
{
    Console.WriteLine($"{jobs[i].Name}: 始まり {first[i]} / 終わり {done[i]}");
}
