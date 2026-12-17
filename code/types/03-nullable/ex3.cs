string[] inputs = ["12", "abc", "0", "-5", "", "30", "0", "0"];

int sum = 0;
int failed = 0;
foreach (string text in inputs)
{
    int? value = ParseOrNull(text);
    Console.WriteLine($"[{text}] → [{value}]");
    if (value is int v)
    {
        sum += v;
    }
    else
    {
        failed++;
    }
}

Console.WriteLine($"合計: {sum}, 失敗: {failed}");

int? ParseOrNull(string text)
{
    return int.TryParse(text, out int n) ? n : null;
}
