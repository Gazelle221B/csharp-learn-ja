Console.WriteLine("[分け方]");
foreach (int count in new[] { 200, 511, 1000, 1022, 1023 })
{
    Console.WriteLine($"{count}個");
    foreach (Batch batch in Instancing.Split(count, 511))
        Console.WriteLine($"  {batch.Start}番から{batch.Count}個");
}

Ball[] balls =
{
    new Ball(-4, 0.1f), new Ball(2, 0.2f), new Ball(5, null),
    new Ball(-1, 0.4f), new Ball(3, null), new Ball(0, 0.6f),
    new Ball(7, 0.7f)
};
Console.WriteLine("[描いた球]");
Draw(balls, false);
Console.WriteLine("[色を直す]");
Draw(balls[1..3], true);

static void Draw(Ball[] balls, bool linear)
{
    foreach (Batch batch in Instancing.Split(balls.Length, 3))
    {
        Row[] table = Instancing.MakeTable(balls, batch, 0.9f, linear);
        for (int id = 0; id < batch.Count; id++)
        {
            float left = Instancing.GetLeft(table, id);
            float tint = Instancing.GetTint(table, id);
            Print($"番号{id} 左{left:F1} 色{tint:F3}");
        }
    }
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

// Tint は、MaterialPropertyBlock で入れた色。null なら入れていない
record Ball(float X, float? Tint);
record Batch(int Start, int Count); // 1 回の命令で描く範囲
record Row(float X, float Tint); // 表の 1 行

static class Instancing
{
    public static List<Batch> Split(int total, int max)
    {
        List<Batch> batches = new List<Batch>();
        for (int start = 0; start < total; start += max)
            batches.Add(new Batch(start, Math.Min(max, total - start)));
        return batches;
    }

    public static Row[] MakeTable(Ball[] balls, Batch batch,
        float materialTint, bool linear)
    {
        Row[] table = new Row[batch.Count];
        for (int i = 0; i < table.Length; i++)
        {
            Ball ball = balls[batch.Start + i];
            float tint = ball.Tint ?? materialTint;
            table[i] = new Row(ball.X, linear ? ToLinear(tint) : tint);
        }
        return table;
    }

    // 球の左端の位置
    public static float GetLeft(Row[] table, int id)
    {
        return table[id].X - 0.5f;
    }

    public static float GetTint(Row[] table, int id)
    {
        return table[id].Tint;
    }

    // Color.linear と同じ計算
    static float ToLinear(float x) => x <= 0.04045f
        ? x / 12.92f
        : MathF.Pow((x + 0.055f) / 1.055f, 2.4f);
}
