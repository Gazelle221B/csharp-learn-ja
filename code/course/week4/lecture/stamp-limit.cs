int dailyLimit = 5;
int[] requests = { -2, 3, 8 };

foreach (int request in requests)
{
    int stamps = Math.Clamp(request, 0, dailyLimit);
    Console.WriteLine($"{request} → {stamps}");
}
