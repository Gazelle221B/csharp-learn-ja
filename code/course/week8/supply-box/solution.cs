if (!int.TryParse(Console.ReadLine(), out int people) || people < 0 || people > 100
    || !int.TryParse(Console.ReadLine(), out int stock) || stock < 0 || stock > 1000)
{
    Console.WriteLine("入力エラー");
    return;
}
int needed = people * 3;
int shortage = Math.Max(0, needed - stock);
int boxes = SupplyRule.CountBoxes(shortage);
Console.WriteLine($"補充{boxes}箱");
Console.WriteLine($"残り{stock + boxes * 8 - needed}個");

static class SupplyRule
{
    public static int CountBoxes(int shortage)
    {
        return (shortage + 7) / 8;
    }
}
