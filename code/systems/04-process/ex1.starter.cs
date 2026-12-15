// 1 文字が時間 1 つ分。A・B・C のどれが CPU を使っていたかの記録
string[] records = ["AABBACCC", "ABCABCAC"];
foreach (string record in records)
{
    Console.WriteLine($"記録 {record}");
    foreach (char name in "ABC")
    {
        int end = 0;      // 最後に動いた時間の次の時刻
        int used = 0;     // CPU を使った時間
        // TODO: record を先頭から見て、end と used を求める
        Console.WriteLine($"  {name}: 終わり {end} / 待った {end - used}");
    }
}
