int count = 0;
foreach (int delta in new[] { -1, 1, 1, 1, -1 })
{
    // TODO: 0〜2に収め、変わらない回は表示を飛ばす
    Console.WriteLine($"{count}個 {count * 180}円");
}
