// 忘れ物の傘を、今度は後ろ(最後に届いた傘)から順に見ます。
string[] umbrellas = { "赤", "青", "黒", "黄", "緑", "白" };

Report("白");
Report("赤");
Report("紫");

void Report(string color)
{
    (int index, int looked) = FindFromBack(umbrellas, color);
    string place = index >= 0 ? $"{index} 番で見つかった" : "見つからない";
    Console.WriteLine($"{color}: {looked} 本見て、{place}");
}

(int index, int looked) FindFromBack(string[] items, string target)
{
    int looked = 0;
    // TODO: 最後の添字から 0 まで逆向きに 1 本ずつ見る。
    // 1 本見るたびに looked を 1 増やし、見つかったら (添字, looked) を返す
    return (-1, looked);
}
