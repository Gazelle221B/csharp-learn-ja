Console.WriteLine($"廊下: {Check([600, 520, 430, 350, 260])}");
Console.WriteLine($"扉の前: {Check([600, 520, 515, 512, 511])}");
Console.WriteLine($"人を待つ: {Check([600, 595, 592, 500, 410])}");
Console.WriteLine($"一度進む: {Check([600, 595, 592, 582, 577])}");

// 10 cm 以上近づかない記録が 3 回続いたら止まったとみなす
string Check(int[] left)
{
    int stuck = 0;
    for (int i = 1; i < left.Length; i++)
    {
        int progress = left[i - 1] - left[i];
        // TODO: 進みが 10 未満なら stuck を増やし、進んだら 0 に戻す
        if (stuck == 3) return $"{i + 1} 回目の記録で停止と判断";
    }
    return "進んでいる";
}
