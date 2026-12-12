// bin と obj を作るための、小さなプログラムです(.gitignore の例で使います)。
int total = 0;
for (int i = 1; i <= 10; i++)
{
    total += i;
}
Console.WriteLine("1 から 10 までの合計: " + total);
