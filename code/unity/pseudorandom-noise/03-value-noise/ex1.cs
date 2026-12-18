foreach (float coordinate in new[] { 0.25f, -0.25f, 2.9f, -1.6f, 3f })
{
    LatticeSpan span = GetLatticeSpan(coordinate);
    Console.WriteLine(FormattableString.Invariant($"[座標 {coordinate:F2}]"));
    Console.WriteLine(FormattableString.Invariant(
        $"目盛り {span.p0} と {span.p1}"));
    Console.WriteLine(FormattableString.Invariant($"重み {span.t:F4}"));
}

static LatticeSpan GetLatticeSpan(float coordinate)
{
    float points = MathF.Floor(coordinate);
    LatticeSpan span = new LatticeSpan();
    span.p0 = (int)points;
    span.p1 = span.p0 + 1;
    float t = coordinate - points;
    span.t = t * t * t * (t * (t * 6f - 15f) + 10f);
    return span;
}

// 両端の目盛りと、左から右へ混ぜる割合
struct LatticeSpan
{
    public int p0, p1;
    public float t;
}
