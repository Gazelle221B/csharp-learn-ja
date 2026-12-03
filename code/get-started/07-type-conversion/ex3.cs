string[] inputs = { "10", "abc", "7", "", "3" };
int sum = 0;
foreach (string s in inputs)
{
    if (int.TryParse(s, out int n))
    {
        sum += n;
    }
}
Console.WriteLine($"合計: {sum}");
