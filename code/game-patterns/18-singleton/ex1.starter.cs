// 水くみ場の当番表 DutyBoard を、キャンプ場に 1 枚だけにします。
// 料理係と見回りは、どちらも DutyBoard.Instance で同じ当番表に書きます。TODO を書いてください。
Cook cook = new Cook();
Patrol patrol = new Patrol();

cook.Sign("月");
patrol.Sign("月");
patrol.Sign("火");

Console.WriteLine($"当番表を作った数: {DutyBoard.Made}");
Console.WriteLine($"月: {DutyBoard.Instance.Who("月")}  火: {DutyBoard.Instance.Who("火")}");

class DutyBoard
{
    readonly Dictionary<string, string> duties = new Dictionary<string, string>();

    // TODO: コンストラクターを外から呼べないようにして、Made を 1 増やす
    public DutyBoard() => Made++;

    // TODO: どこからでも同じ 1 枚に届く static のプロパティ Instance を書く
    public static DutyBoard Instance => new DutyBoard();

    public static int Made { get; private set; }

    public bool Sign(string day, string name)
    {
        if (duties.ContainsKey(day)) return false;
        duties[day] = name;
        return true;
    }

    public string Who(string day) => duties.TryGetValue(day, out string? name) ? name : "(なし)";
}

class Cook
{
    public void Sign(string day) =>
        Console.WriteLine($"料理係: {day} → {(DutyBoard.Instance.Sign(day, "料理係") ? "書けた" : "もう埋まっている")}");
}

class Patrol
{
    public void Sign(string day) =>
        Console.WriteLine($"見回り: {day} → {(DutyBoard.Instance.Sign(day, "見回り") ? "書けた" : "もう埋まっている")}");
}
