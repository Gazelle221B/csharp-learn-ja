// 1 周 1000 ms の動きから「移動」へ抜ける
Console.WriteLine($"300 ms に合図、待たない: {Leave(300, false)} ms");
Console.WriteLine($"300 ms に合図、0.8 で: {Leave(300, true)} ms");
Console.WriteLine($"900 ms に合図、待たない: {Leave(900, false)} ms");
Console.WriteLine($"900 ms に合図、0.8 で: {Leave(900, true)} ms");

int Leave(int signAt, bool hasExitTime)
{
    if (!hasExitTime) return signAt;
    int door = 800;               // 1 周目の出口
    while (door < signAt)
        door += 1000;             // 過ぎていたら、次の周の出口
    return door;
}
