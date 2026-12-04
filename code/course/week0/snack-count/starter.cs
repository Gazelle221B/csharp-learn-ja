int bags = ReadCount();
int looseBiscuits = ReadCount();

// TODO: 合計を計算し、指定の形で表示する。

static int ReadCount()
{
    // 数に直せない入力で練習が止まらないよう、0個として扱う。
    string? line = Console.ReadLine();
    if (int.TryParse(line, out int count) && count >= 0 && count <= 1000)
    {
        return count;
    }

    return 0;
}
