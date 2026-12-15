// 同じ誕生日の人がいるかを、2 つのやり方で調べます。
// 誕生日は 1 月 1 日を 1 とした通しの日付(1〜366)で表します。
int[] groupA = { 45, 201, 310, 88, 201, 12 };
int[] groupB = new int[30];
for (int i = 0; i < groupB.Length; i++)
{
    // 37 ずつずらすと、30 人とも違う日になる
    groupB[i] = i * 37 % 366 + 1;
}

Compare("A 組(6 人)", groupA);
Compare("B 組(30 人)", groupB);

void Compare(string name, int[] days)
{
    (bool pairFound, int compares) = ByPairs(days);
    (bool boxFound, int looks, int boxes) = ByCalendar(days);
    Console.WriteLine(name);
    Console.WriteLine($"  全員と比べる: {Answer(pairFound)}、比べた {compares} 回");
    Console.WriteLine(
        $"  暦に印を付ける: {Answer(boxFound)}、見た {looks} 回、" +
        $"印の箱 {boxes} 個");
}

string Answer(bool found) => found ? "同じ日あり" : "同じ日なし";

// 新しく来た人が、先にいた全員と比べる。余分な入れ物は使わない
(bool found, int compares) ByPairs(int[] days)
{
    int compares = 0;
    for (int i = 0; i < days.Length; i++)
    {
        for (int j = 0; j < i; j++)
        {
            compares++;
            if (days[j] == days[i])
            {
                return (true, compares);
            }
        }
    }
    return (false, compares);
}

// 日付ごとの箱(添字 0 は使わない)に印を付けていく
(bool found, int looks, int boxes) ByCalendar(int[] days)
{
    bool[] seen = new bool[367];
    int looks = 0;
    foreach (int day in days)
    {
        looks++;
        if (seen[day])
        {
            return (true, looks, seen.Length);
        }
        seen[day] = true;
    }
    return (false, looks, seen.Length);
}
