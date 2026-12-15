int[] numbers = [5, 13, 200, 255];
foreach (int n in numbers)
{
    Console.WriteLine($"{n,3} = {ToBinary(n, 8)} = 0x{n:X2}");
}

// 2 で割った余りが、右の桁から順に 1 つずつ決まる
string ToBinary(int value, int width)
{
    string digits = "";
    for (int i = 0; i < width; i++)
    {
        if (i == 4) digits = " " + digits;   // 4 桁ごとに区切る
        digits = (value % 2) + digits;
        value /= 2;
    }
    return digits;
}
