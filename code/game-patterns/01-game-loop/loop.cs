// 入力を見る → 状態を進める → 描く、を 1 周として 5 周まわします。
// 毎回同じ結果になるように、押されたキーは前もって配列に並べておきます。
string[] keys = { "右", "右", "なし", "左", "右" };
int position = 1;

for (int frame = 1; frame <= keys.Length; frame++)
{
    // 1. 入力を見る
    string key = keys[frame - 1];

    // 2. 状態を進める
    if (key == "右") position++;
    if (key == "左") position--;

    // 3. 描く
    Console.WriteLine($"{frame} 周目 {Draw(position)}  (入力: {key})");
}

// 線路を 8 マスの文字で描きます。ロボットのいるマスだけ R にします。
static string Draw(int position)
{
    string line = "";
    for (int i = 0; i < 8; i++)
    {
        line += i == position ? "R" : ".";
    }
    return line;
}
