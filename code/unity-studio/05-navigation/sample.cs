// 床を横から見る。400 と 430 の間に壁がある
Floor[] floors = [new("受付側", 0, 400), new("倉庫側", 430, 800)];

Console.WriteLine(Find(420, 50));
Console.WriteLine(Find(420, 5));
Console.WriteLine(Find(390, 50));

string Find(int target, int range)
{
    string best = "見つからない";
    int bestGap = range;
    foreach (Floor floor in floors)
    {
        int point = Math.Clamp(target, floor.From, floor.To);
        int gap = Math.Abs(target - point);
        if (gap > bestGap) continue;
        bestGap = gap;
        best = $"{floor.Name} {point} cm";
    }
    return $"{target} cm から {range} cm 以内: {best}";
}

record Floor(string Name, int From, int To);
