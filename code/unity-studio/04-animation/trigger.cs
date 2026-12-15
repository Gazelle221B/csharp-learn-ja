// 手を振る動きは 800 ms。その間にも 2 回押してしまった
int[] presses = [0, 300, 600];
Console.WriteLine($"そのまま: {Play(false)}");
Console.WriteLine($"戻るときに消す: {Play(true)}");

string Play(bool reset)
{
    bool trigger = false;
    int endsAt = -1;                      // -1 なら待機中
    var starts = new List<int>();
    for (int ms = 0; ms <= 2000; ms += 100)
    {
        if (presses.Contains(ms)) trigger = true;
        if (ms == endsAt)
        {
            endsAt = -1;
            if (reset) trigger = false;   // ResetTrigger にあたる
        }
        if (endsAt < 0 && trigger)
        {
            starts.Add(ms);
            endsAt = ms + 800;
            trigger = false;              // 遷移が使ったら消える
        }
    }
    return $"{starts.Count} 回({string.Join("、", starts)} ms から)";
}
