Show("変更前", [29, 28, 30, 62, 29, 28, 30, 61, 27]);
Show("変更後", [35, 36, 35, 36, 35, 36, 35, 37, 35]);

void Show(string title, int[] frames)
{
    int[] sorted = [.. frames.Order()];
    int middle = sorted[sorted.Length / 2];
    int over = frames.Count(ms => ms > 33);
    Console.WriteLine(title);
    Console.WriteLine($"  平均 {frames.Sum() / frames.Length} ms");
    Console.WriteLine($"  真ん中 {middle} ms、最長 {sorted[^1]} ms");
    Console.WriteLine($"  33 ms を越えた数 {over} / {frames.Length}");
}
