// 1 文字が時間 1 つ分。A・B・C のどれが CPU を使っていたかの記録
string[] records = ["AABBACCC", "ABCABCAC"];
foreach (string record in records)
{
    Console.WriteLine($"記録 {record}");
    foreach (char name in "ABC")
    {
        int end = 0;      // 最後に動いた時間の次の時刻
        int used = 0;     // CPU を使った時間
        for (int time = 0; time < record.Length; time++)
        {
            if (record[time] != name) continue;
            end = time + 1;
            used++;
        }
        Console.WriteLine($"  {name}: 終わり {end} / 待った {end - used}");
    }
}
