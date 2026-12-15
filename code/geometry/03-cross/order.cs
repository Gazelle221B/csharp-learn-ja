int Cross(int ax, int ay, int bx, int by)
{
    return ax * by - ay * bx;
}

Console.WriteLine(Cross(2, 0, 0, 3));
Console.WriteLine(Cross(0, 3, 2, 0));
Console.WriteLine(Cross(2, 0, -3, 0));
