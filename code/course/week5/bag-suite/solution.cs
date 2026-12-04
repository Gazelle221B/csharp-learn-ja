if (!int.TryParse(Console.ReadLine(), out int caseCount)
    || caseCount < 0 || caseCount > 6)
{
    Console.WriteLine("入力エラー");
    return;
}

int[] items = new int[caseCount];
int[] answers = new int[caseCount];
for (int i = 0; i < caseCount; i++)
{
    if (!int.TryParse(Console.ReadLine(), out items[i])
        || items[i] < 0 || items[i] > 100
        || !int.TryParse(Console.ReadLine(), out answers[i])
        || answers[i] < 0 || answers[i] > 25)
    {
        Console.WriteLine("入力エラー");
        return;
    }
}

int passed = 0;
for (int i = 0; i < items.Length; i++)
{
    if (Check(i + 1, answers[i], BagCount(items[i])))
    {
        passed++;
    }
}
Console.WriteLine($"合格: {passed}/{items.Length}");

int BagCount(int items)
{
    return (items + 3) / 4;
}

bool Check(int number, int expected, int actual)
{
    bool ok = expected == actual;
    Console.WriteLine(ok ? $"{number}: OK" : $"{number}: NG");
    return ok;
}
