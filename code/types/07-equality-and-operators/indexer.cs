// インデクサー: obj[添字] の形で要素にアクセスできるようにする。
var scores = new ScoreBoard();
scores["Aki"] = 80;
scores["Ben"] = 65;
scores["Aki"] += 5;   // 読み書きの両方が使える

Console.WriteLine($"Aki: {scores["Aki"]}");
Console.WriteLine($"Ben: {scores["Ben"]}");
Console.WriteLine($"Chika: {scores["Chika"]}");   // 未登録は 0

var week = new Week();
Console.WriteLine(week[0]);
Console.WriteLine(week[^1]);   // 末尾からの添字(Length と this[int] があれば使える)

class ScoreBoard
{
    private readonly Dictionary<string, int> _scores = [];

    public int this[string name]
    {
        get => _scores.GetValueOrDefault(name);
        set => _scores[name] = value;
    }
}

class Week
{
    private readonly string[] _days = ["月", "火", "水", "木", "金", "土", "日"];

    public int Length => _days.Length;
    public string this[int index] => _days[index];
}
