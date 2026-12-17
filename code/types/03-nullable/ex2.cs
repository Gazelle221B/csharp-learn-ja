string?[] words = ["apple", null, "kiwi", "", null, "fig"];

int total = 0;
int missing = 0;
foreach (string? w in words)
{
    total += w?.Length ?? 0;
    if (w is null)
    {
        missing++;
    }
}

Console.WriteLine($"合計文字数: {total}");
Console.WriteLine($"null の個数: {missing}");
