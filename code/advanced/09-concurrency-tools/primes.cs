int[] numbers = Enumerable.Range(1, 5000).ToArray();

int one = numbers.Count(IsPrime);
int shared = numbers.AsParallel().Count(IsPrime);
Console.WriteLine($"1 人で数える: {one} 個");
Console.WriteLine($"手分けする: {shared} 個");

int[] first = numbers.AsParallel().AsOrdered()
    .Where(IsPrime).Take(5).ToArray();
Console.WriteLine("小さい順に 5 個");
Console.WriteLine($"  {string.Join(",", first)}");

// 1 とその数でしか割り切れない数か
bool IsPrime(int number)
{
    for (int i = 2; i < number; i++)
    {
        if (number % i == 0)
        {
            return false;
        }
    }
    return number > 1;
}
