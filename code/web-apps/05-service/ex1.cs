int stock = 4;
foreach (int n in new[] { -1, 4, 3, 2, 1 })
{
    bool ok = n >= 1 && n <= 3 && n <= stock;
    if (ok) stock -= n;
    Console.WriteLine($"{(ok ? "受付" : "見送り")} 残り{stock}個");
}
