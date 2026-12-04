int bags = ReadCount();
int looseBiscuits = ReadCount();

// TODO: 合計を計算し、指定の形で表示する。

static int ReadCount()
{
    return int.Parse(Console.ReadLine() ?? "0");
}
