string[] inputs = ["12", "abc", "0", "7", "", "30"];

int sum = 0;
int failed = 0;
foreach (string text in inputs)
{
    int? value = ParseOrNull(text);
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
