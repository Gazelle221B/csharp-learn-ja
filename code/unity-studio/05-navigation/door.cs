int radius = 50;                  // カートの中心から外側まで、cm

foreach (int door in new[] { 80, 110, 200 })
{
    int lane = door - radius * 2; // 中心が動ける幅
    string result = lane > 0 ? $"中心の道幅 {lane} cm" : "道ができない";
    Console.WriteLine($"扉 {door} cm: {result}");
}
