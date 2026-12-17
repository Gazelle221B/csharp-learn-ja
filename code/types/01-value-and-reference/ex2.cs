int x = 3;
int y = 8;
Swap(ref x, ref y);
Console.WriteLine($"x={x}, y={y}");

int p = 12;
int q = -5;
Swap(ref p, ref q);
Console.WriteLine($"p={p}, q={q}");

void Swap(ref int a, ref int b)
{
    int temp = a;
    a = b;
    b = temp;
}
