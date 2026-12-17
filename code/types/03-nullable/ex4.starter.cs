foreach (int? score in new int?[] { 85, null, 0, 60, 59 })
{
    Console.WriteLine($"[{score}] {Judge(score)}");
}

string Judge(int? score)
{
    // TODO: 点数がない人に "未受験" を返す
    if (score >= 60)
    {
        return "合格";
    }
    return "不合格";
}
