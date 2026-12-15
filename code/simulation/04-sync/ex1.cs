int[] samples = [5, 20, 30, 35];
int now = 30;
int limit = 10;
foreach (int time in samples)
{
    int age = now - time;
    if (age >= 0 && age <= limit)
        Console.WriteLine($"{time} ms: {age} ms 前");
}
