int x = 3;
int y = 8;
Swap(ref x, ref y);
Console.WriteLine($"x={x}, y={y}");

int p = 12;
int q = -5;
Swap(ref p, ref q);
Console.WriteLine($"p={p}, q={q}");

// TODO: 2 つの引数の値を入れ替えるメソッドを完成させる
void Swap(ref int a, ref int b)
{
}
