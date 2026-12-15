Console.WriteLine(Judge(true, Route.Complete, 0));
Console.WriteLine(Judge(false, Route.Complete, 300));
Console.WriteLine(Judge(false, Route.Complete, 50));
Console.WriteLine(Judge(false, Route.Partial, 300));
Console.WriteLine(Judge(false, Route.Partial, 20));
Console.WriteLine(Judge(false, Route.Invalid, 0));

string Judge(bool pending, Route route, int left)
{
    if (pending) return "計算中";
    if (route == Route.Invalid) return "道がない";
    if (route == Route.Partial)
        return left <= 50 ? "行ける端まで来た" : "途中まで移動中";
    return left <= 50 ? "到着" : "移動中";
}

enum Route { Complete, Partial, Invalid }
