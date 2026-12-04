string?[] words = ["apple", null, "kiwi", "", null];

int total = 0;
foreach (string? w in words)
{
    total += w?.Length ?? 0;
}

Console.WriteLine($"合計文字数: {total}");
