int stock = 2;
foreach (int count in new[] { 0, 2, 3 })
{
    string message = count < 1 ? "個数を選んでください"
        : count > stock ? $"残り{stock}個です"
        : $"{count}個で確認へ進む";
    Console.WriteLine(message);
}
