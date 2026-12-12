// シャボン玉の機械です。x のフレームに 1 つ吹き、玉は 1 フレームに 1 マス右へ飛び、4 フレームで割れます。
// 吹くたびに new で作り、割れたら一覧から外して捨てます。
string blows = "xx.xxx.xx.xx"; // 12 フレームの、吹くかどうか
List<Bubble> flying = new List<Bubble>();
int most = 0;

for (int frame = 1; frame <= blows.Length; frame++)
{
    foreach (Bubble bubble in flying) bubble.Fly();
    flying.RemoveAll(bubble => bubble.Age == Bubble.Life); // 割れた玉を捨てる
    if (blows[frame - 1] == 'x') flying.Add(new Bubble());
    most = Math.Max(most, flying.Count);
    Console.WriteLine($"{frame,2}: {Draw(flying)}  作った {Bubble.Made}");
}
Console.WriteLine($"作った玉: {Bubble.Made} 個、同時に飛んでいたのは最大 {most} 個");

string Draw(List<Bubble> bubbles)
{
    char[] line = ".....".ToCharArray();
    foreach (Bubble bubble in bubbles) line[bubble.X] = 'o';
    return new string(line);
}

class Bubble
{
    public const int Life = 4;
    public static int Made;

    public Bubble() => Made++; // new するたびに数える

    public int X { get; private set; }
    public int Age { get; private set; }

    public void Fly()
    {
        X++;
        Age++;
    }
}
