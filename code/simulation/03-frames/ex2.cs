(int Raw, int Expected)[] marks = [(95, 10), (100, 0), (105, -10)];
foreach (var mark in marks)
{
    int shown = (mark.Raw - 100) * 2;
    int error = shown - mark.Expected;
    if (error != 0)
        Console.WriteLine($"{mark.Raw}: 差 {error} 度");
}
