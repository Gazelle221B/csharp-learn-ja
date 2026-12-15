const int PageSize = 32;
var table = new Dictionary<int, int> { [0] = 2, [1] = 5, [2] = 1 };
int[] addresses = [10, 40, 70, 100];
foreach (int address in addresses)
{
    int page = address / PageSize;
    int offset = address % PageSize;
    if (table.TryGetValue(page, out int frame))
    {
        int real = frame * PageSize + offset;
        Console.WriteLine($"{address}: ページ {page} の {offset} → {real} 番地");
    }
    else
    {
        Console.WriteLine($"{address}: ページ {page} の {offset} → ページフォールト");
    }
}
