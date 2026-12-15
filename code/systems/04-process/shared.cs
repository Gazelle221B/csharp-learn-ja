// count++ は「読む・手元で 1 足す・書く」の 3 つに分かれて進む
foreach (string order in new[] { "AAABBB", "ABABAB" })
{
    int count = 0;           // 2 つのスレッドが共有する変数
    int[] mine = [0, 0];     // それぞれの手元の値
    int[] step = [0, 0];     // それぞれの次の仕事
    Console.WriteLine($"交代の順番 {order}");
    foreach (char who in order)
    {
        int t = who == 'A' ? 0 : 1;
        if (step[t] == 0) mine[t] = count;
        if (step[t] == 1) mine[t]++;
        if (step[t] == 2) count = mine[t];
        string[] jobs = ["読む", "足す", "書く"];
        Console.WriteLine(
            $"  {who} {jobs[step[t]]}  手元 {mine[t]} / count {count}");
        step[t]++;
    }
    Console.WriteLine($"  最後の count は {count}");
}
