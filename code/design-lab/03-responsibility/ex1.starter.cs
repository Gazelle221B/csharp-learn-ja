var shelf = new Shelf();
foreach (int want in new[] { 4, 2, 2, 1 })
    Console.WriteLine($"貸出{shelf.Take(want)} 残り{shelf.Left}");

class Shelf
{
    // TODO: 外からは読み取りだけにする
    public int Left { get; set; } = 3;
    public int Take(int want)
    {
        // TODO: 受け付けたときだけ減らす
        return 0;
    }
}
