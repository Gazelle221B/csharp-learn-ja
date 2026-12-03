foreach (int t in new[] { -5, 0, 12, 25, 37 })
{
    Console.WriteLine($"{t}: {Feel(t)}");
}

// TODO: 関係パターンで分類する。
//       0 未満 => "凍える"、0 以上 20 未満 => "涼しい"、20 以上 30 未満 => "快適"、30 以上 => "暑い"
string Feel(int t)
{
    return "";
}
