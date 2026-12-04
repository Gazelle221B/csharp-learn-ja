int count = 0;
while (true)
{
    string label = Console.ReadLine() ?? "おわり";
    if (label == "おわり")
    {
        break;
    }

    count++;
    Console.WriteLine($"受付 {count}: {label}");
}
Console.WriteLine($"受付数: {count}");
