Recent<int> score = new(10);
score.Set(15);
Console.WriteLine($"{score.Previous} → {score.Current}");
score.Set(12);
Console.WriteLine($"{score.Previous} → {score.Current}");
Console.WriteLine($"差: {score.Current - score.Previous}");

Recent<string> page = new("表紙");
Console.WriteLine($"{page.Previous} → {page.Current}");
page.Set("目次");
page.Set("1 章");
Console.WriteLine($"{page.Previous} → {page.Current}");

// 今の値と、1 つ前の値を覚えておく入れ物
class Recent<T>(T first)
{
    public T Current { get; private set; } = first;
    public T Previous { get; private set; } = first;

    public void Set(T next)
    {
        // TODO: 今の値を 1 つ前へ移してから、新しい値に替える
    }
}
