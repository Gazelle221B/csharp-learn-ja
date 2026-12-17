foreach (int? score in new int?[] { 85, null, 0, 60, 59 })
{
    Console.WriteLine($"[{score}] {Judge(score)}");
}

string Judge(int? score)
{
    if (!score.HasValue)
    {
        return "未受験";
    }
    if (score.Value >= 60)
    {
        return "合格";
    }
    return "不合格";
}
