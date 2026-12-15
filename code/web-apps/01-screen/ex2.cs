int price = 180;
int stock = 3;
foreach (int n in new[] { 0, 1, 3, 4 })
{
    string label = n < 1 ? "個数を選んでください"
        : n > stock ? $"残り{stock}個です"
        : $"{n}個 合計{price * n}円";
    Console.WriteLine(label);
}
