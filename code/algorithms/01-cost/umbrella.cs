// 忘れ物の傘を前から順に見て、探している色を探します。
// 同じ 6 本でも、探す色によって見る回数が変わります。
string[] umbrellas = { "赤", "青", "黒", "黄", "緑", "白" };

Report("赤");
Report("緑");
Report("紫");

void Report(string color)
{
    (int index, int looked) = Find(umbrellas, color);
    string place = index >= 0 ? $"{index} 番で見つかった" : "見つからない";
    Console.WriteLine($"{color}: {looked} 本見て、{place}");
}

// 見つかったら、その場で止める
(int index, int looked) Find(string[] items, string target)
{
    int looked = 0;
    for (int i = 0; i < items.Length; i++)
    {
        looked++;
        if (items[i] == target)
        {
            return (i, looked);
        }
    }
    return (-1, looked);
}
