int shelfCount = int.Parse(Console.ReadLine() ?? "0");
if (shelfCount < 0 || shelfCount > 10)
{
    Console.WriteLine("棚数が範囲外です");
    return;
}
int[] books = new int[shelfCount];
for (int index = 0; index < books.Length; index++)
{
    books[index] = int.Parse(Console.ReadLine() ?? "0");
}
int total = 0;
int emptyCount = 0;
foreach (int count in books)
{
    total += count;
    if (count == 0)
    {
        emptyCount++;
    }
}
Console.WriteLine($"合計: {total}冊");
Console.WriteLine($"空の棚: {emptyCount}");
