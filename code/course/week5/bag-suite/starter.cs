string[] counts = (Console.ReadLine() ?? "")
    .Split(' ', StringSplitOptions.RemoveEmptyEntries);
string[] expected = (Console.ReadLine() ?? "")
    .Split(' ', StringSplitOptions.RemoveEmptyEntries);

if (counts.Length != expected.Length || counts.Length > 6)
{
    Console.WriteLine("入力エラー");
    return;
}
int[] items = new int[counts.Length];
int[] answers = new int[counts.Length];
for (int i = 0; i < counts.Length; i++)
{
    if (!int.TryParse(counts[i], out items[i])
        || items[i] < 0 || items[i] > 100
        || !int.TryParse(expected[i], out answers[i])
        || answers[i] < 0 || answers[i] > 25)
    {
        Console.WriteLine("入力エラー");
        return;
    }
}

int passed = 0;
for (int i = 0; i < items.Length; i++)
{
    // TODO: Check を呼び、合格した数を数えます。
}
Console.WriteLine($"合格: {passed}/{items.Length}");

int BagCount(int items)
{
    // TODO: 4 個まで入る袋の必要枚数を返します。
    return 0;
}

bool Check(int number, int expected, int actual)
{
    // TODO: 結果を表示し、一致したかを返します。
    return false;
}
