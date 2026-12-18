using static System.Math;
using Pair = (string Key, int Value);

Console.WriteLine(Pow(2, 10));

Pair apple = ("りんご", 3);
Pair orange = ("みかん", 8);
Console.WriteLine($"{apple.Key}={apple.Value}");
Console.WriteLine($"{orange.Key}={orange.Value}");
Console.WriteLine($"差: {Gap(apple, orange)}");
Console.WriteLine($"差: {Gap(orange, apple)}");     // 逆に渡しても同じ差
Pair grape = ("ぶどう", 12);
Console.WriteLine($"差: {Gap(grape, apple)}");      // 別の組では、別の差

int Gap(Pair left, Pair right) => Abs(left.Value - right.Value);
