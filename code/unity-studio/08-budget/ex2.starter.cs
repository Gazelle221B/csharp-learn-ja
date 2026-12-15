int[] before = [30, 31, 46, 30, 45, 31, 30, 47];
Show("粒を半分", "同じ端末", before, [29, 30, 31, 30, 34, 30, 29, 30]);
Show("影を追加", "同じ端末", before, [36, 37, 48, 36, 47, 37, 36, 49]);
Show("粒を半分", "別の端末", before, [15, 16, 15, 16, 15, 16, 15, 16]);

void Show(string change, string device, int[] old, int[] now)
{
    // TODO: 端末が違えば測り直す。同じなら回数が減ったかで決める
    string result = "採用する";
    Console.WriteLine($"{change}({device}): {Over(old)} → {Over(now)} 回");
    Console.WriteLine($"  {result}");
}

// TODO: 33 ms を越えたコマを数える
int Over(int[] frames) => 0;
