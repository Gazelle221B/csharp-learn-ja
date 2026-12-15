int stock = 4;
foreach (int n in new[] { -1, 4, 3, 2, 1 })
{
    // TODO: 注文の範囲と在庫を確かめ、通るときだけ引く
    bool ok = false;
    Console.WriteLine($"{(ok ? "受付" : "見送り")} 残り{stock}個");
}
