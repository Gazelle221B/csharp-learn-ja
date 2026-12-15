int[] a = [7, 5];
int[] b = [3, 11];
int alpha = Math.Min(a[0], a[1]);

int beta = b[0];
if (beta <= alpha)
{
    Console.WriteLine("Bの2枚目を省く");
}
else
{
    Console.WriteLine("Bの2枚目も読む");
    beta = Math.Min(beta, b[1]);
}

Console.WriteLine($"先手 {Math.Max(alpha, beta)}点");
