int[] years = { 1900, 2000, 2024, 2025 };
foreach (int year in years)
{
    bool leap = year % 4 == 0 && year % 100 != 0 || year % 400 == 0;
    Console.WriteLine(leap);
}
