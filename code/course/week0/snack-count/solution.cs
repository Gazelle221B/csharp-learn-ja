int bags = ReadCount();
int looseBiscuits = ReadCount();

int biscuitsPerBag = 8;
int total = bags * biscuitsPerBag + looseBiscuits;
Console.WriteLine($"ビスケット: {total}個");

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
