// 回転の速さ、移動の速さ、往復の振幅、往復の周波数の順です。
Show("三つとも使う", 90f, 2f, 1f, 0.5f);
Show("その場で回る", 90f, 0f, 0f, 0f);
Show("振幅が 0", 0f, 2f, 0f, 0.5f);
Show("周波数が 0", 0f, 2f, 1f, 0f);
Show("両方そろった往復", 0f, 0f, 1f, 0.5f);
Show("逆向きに進む", 0f, -1.5f, 0f, 0f);
Show("逆側から揺れる", 0f, 0f, -1f, 0.5f);
Show("周波数が負", 0f, 0f, 1f, -0.5f);
Show("全部 0", 0f, 0f, 0f, 0f);

static void Show(string title, float angularSpeed, float speed,
    float amplitude, float frequency)
{
    List<string> behaviors = new List<string>();
    if (angularSpeed != 0f) behaviors.Add("回転");
    if (speed != 0f) behaviors.Add("移動");
    // 距離か回数の片方でも 0 なら、形は揺れない
    if (amplitude != 0f && frequency != 0f) behaviors.Add("往復");

    string list = behaviors.Count == 0 ? "なし" : string.Join(" ", behaviors);
    Console.WriteLine(title);
    Console.WriteLine($"  {list}");
}
