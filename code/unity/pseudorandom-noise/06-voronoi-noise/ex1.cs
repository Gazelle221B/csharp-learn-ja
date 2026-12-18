Show(0.9f, 0.5f, 0.7f, 0.5f, 0.3f, 0.6f);
Show(0.2f, 0.8f, 0.4f);

static void Show(params float[] distances)
{
    // まだ何も見つけていない印として、どの距離よりも大きい 2 を入れる
    float f1 = 2f, f2 = 2f;
    Console.WriteLine("[近い点を探す]");
    foreach (float distance in distances)
    {
        (f1, f2) = UpdateVoronoiMinima(f1, f2, distance);
        Console.WriteLine(FormattableString.Invariant(
            $"{distance:F1} が来た: {f1:F1} {f2:F1}"));
    }
    Console.WriteLine(FormattableString.Invariant($"F2−F1 = {f2 - f1:F1}"));
}

static (float f1, float f2) UpdateVoronoiMinima(
    float f1, float f2, float distance)
{
    if (distance < f1) return (distance, f1);
    if (distance < f2) return (f1, distance);
    return (f1, f2);
}
