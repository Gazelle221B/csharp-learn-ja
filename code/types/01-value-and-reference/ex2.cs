int x = 3;
int y = 8;
Swap(ref x, ref y);
Console.WriteLine($"x={x}, y={y}");

void Swap(ref int a, ref int b)
{
    int temp = a;
    a = b;
    b = temp;
}
