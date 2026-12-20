using System.Diagnostics.CodeAnalysis;

ShowPlace("星の地図");
ShowPlace("料理の本");

void ShowPlace(string title)
{
    if (TryFindPlace(title, out string? place))
    {
        // true のときは null でないと伝わり、警告が出ない
        Console.WriteLine($"{title}: {place[0]} の棚 ({place})");
    }
    else
    {
        Console.WriteLine($"{title}: 見つかりません");
    }
}

// true を返したら、place は null ではないと約束する
bool TryFindPlace(string title, [NotNullWhen(true)] out string? place)
{
    place = title switch
    {
        "恐竜図鑑" => "A-12",
        "星の地図" => "C-03",
        _ => null,
    };
    return place is not null;
}
