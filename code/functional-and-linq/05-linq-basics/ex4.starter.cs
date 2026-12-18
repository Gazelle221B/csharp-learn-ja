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
    // TODO 1: 30 分以上の待ち時間のうち、最初のもの。1 つもなければ -1
    int firstLong = 0;
    // TODO 2: 待ち時間が 0 分の窓口が、1 つでもあるか
    bool anyFree = false;
    // TODO 3: どの窓口も、待ち時間が 60 分未満か
    bool allShort = false;
    Console.WriteLine($"長い待ち {firstLong} / 空き {anyFree} / 全部短い {allShort}");
}
