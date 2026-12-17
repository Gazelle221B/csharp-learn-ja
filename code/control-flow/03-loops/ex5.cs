for (int i = 1; i <= 20; i++)
{
    if (i % 4 == 0)
    {
        continue;
    }
    if (i == 11)
    {
        break;
    }
    Console.Write($"[{i}]");
}

Console.WriteLine();
Console.WriteLine("点検おわり");
