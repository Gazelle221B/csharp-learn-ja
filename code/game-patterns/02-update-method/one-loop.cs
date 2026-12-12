// 花火の打ち上げを、ループの中に全部書いた形です。
// ロケットは 1 フレームに 1 マス、風船は 2 フレームに 1 マス上がる決まりです。
// 風船を後から足したとき、ループの中に動かす処理を書き忘れました。
List<int> rockets = new List<int> { 0 };
List<int> balloons = new List<int> { 0 };

for (int frame = 1; frame <= 4; frame++)
{
    for (int i = 0; i < rockets.Count; i++)
    {
        rockets[i]++;
    }
    // ここに風船を動かす処理が要るのに、書かれていない

    Console.WriteLine($"{frame} フレーム目: ロケット 高さ {rockets[0]}、風船 高さ {balloons[0]}");
}
