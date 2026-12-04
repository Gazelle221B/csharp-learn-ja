Check("参加者なし", 0, WorkshopFee(0));
Check("1 人", 200, WorkshopFee(1));
Check("3 人", 600, WorkshopFee(3));

int WorkshopFee(int people)
{
    return people * 200;
}

void Check(string name, int expected, int actual)
{
    if (expected == actual)
    {
        Console.WriteLine($"OK {name}");
    }
    else
    {
        Console.WriteLine($"NG {name} 期待={expected} 実際={actual}");
    }
}
