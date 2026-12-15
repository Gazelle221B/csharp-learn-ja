// 受付に着いた直後、次の目的地「出口」を頼んだ
Reading[] readings =
[
    new(true, 0),                 // 新しい道を計算中。0 は前の残り
    new(false, 600),
    new(false, 250),
    new(false, 40),
];

for (int i = 0; i < readings.Length; i++)
{
    Reading r = readings[i];
    bool hasty = r.Left <= 50;
    bool careful = !r.Pending && r.Left <= 50;
    Console.WriteLine($"{i + 1} 回目 残り {r.Left} cm");
    Console.WriteLine($"  距離だけ: {Say(hasty)}");
    Console.WriteLine($"  計算中も見る: {Say(careful)}");
}

string Say(bool arrived) => arrived ? "到着" : "まだ";

record Reading(bool Pending, int Left);
