// 確かめる側(書き換えない)。窓口ごとの待ち時間(分)を、いくつかの並びで調べる
Report([12, 0, 35, 8, 40]);
Report([5, 10]);
Report([60, 0]);
Report([30]);
Report([12, 65, 31]);
// どれも境目の 1 つ手前か 1 つ先: 30 分に 1 分足りない、0 分ではない 1 分、60 分に 1 分足りない
Report([29, 1, 59]);
Report([]);

void Report(int[] waits)
{
    int firstLong = waits.FirstOrDefault(w => w >= 30, -1);
    bool anyFree = waits.Any(w => w == 0);
    bool allShort = waits.All(w => w < 60);
    Console.WriteLine($"長い待ち {firstLong} / 空き {anyFree} / 全部短い {allShort}");
}
