Console.WriteLine(Judge(true, Route.Complete, 0));
Console.WriteLine(Judge(false, Route.Complete, 300));
Console.WriteLine(Judge(false, Route.Complete, 50));
Console.WriteLine(Judge(false, Route.Partial, 300));
Console.WriteLine(Judge(false, Route.Partial, 20));
Console.WriteLine(Judge(false, Route.Invalid, 0));

string Judge(bool pending, Route route, int left)
{
    // TODO: 距離を見る前に、計算中・道がない・途中までを分ける
    return left <= 50 ? "到着" : "移動中";
}

enum Route { Complete, Partial, Invalid }
