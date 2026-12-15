foreach (bool remember in new[] { false, true })
{
    var shop = new Shop(remember);
    Console.WriteLine(remember ? "番号を覚える店" : "番号を見ない店");
    shop.Order(1);
    Console.WriteLine("  返事が途中で消えたので、もう一度頼む");
    shop.Order(1);
    Console.WriteLine($"  最後の在庫 {shop.Stock}");
}

class Shop(bool remember)
{
    private readonly HashSet<int> done = [];   // 済ませた依頼の番号
    public int Stock { get; private set; } = 5;

    public void Order(int id)
    {
        if (remember && !done.Add(id))
        {
            Console.WriteLine($"  依頼 {id} 番は済み。前の返事を送り直す");
            return;
        }
        Stock--;
        Console.WriteLine($"  依頼 {id} 番を受けた → 在庫 {Stock}");
    }
}
