foreach (int t in new[] { -5, -1, 0, 12, 19, 20, 25, 29, 30, 37 })
{
    Console.WriteLine($"{t}: {Feel(t)}");
}

// TODO: 関係パターンで分類する。0 未満は "凍える"、0 以上 20 未満は "涼しい"、
//       20 以上 30 未満は "快適"、30 以上は "暑い"
string Feel(int t)
{
    return "";
}
