// 同じ X と時刻のまま、名前だけを変えて 3 つの関数を呼びます。
Show(FunctionLibrary.FunctionName.Ripple);
Show(FunctionLibrary.FunctionName.Wave);
Show(FunctionLibrary.FunctionName.MultiWave);

static void Show(FunctionLibrary.FunctionName name)
{
    FunctionLibrary.Function f = FunctionLibrary.GetFunction(name);
    float y = f(0.25f, 0.25f);
    Console.WriteLine(FormattableString.Invariant($"{name}: 高さ {y:F2}"));
}

static class FunctionLibrary
{
    public delegate float Function(float x, float t);

    public enum FunctionName { Wave, MultiWave, Ripple }

    // FunctionName と同じ順番にすると、番号がそろう
    static Function[] functions = { Wave, MultiWave, Ripple };

    public static Function GetFunction(FunctionName name)
    {
        return functions[(int)name];
    }

    static float Wave(float x, float t)
    {
        return MathF.Sin(MathF.PI * (x + t));
    }

    static float MultiWave(float x, float t)
    {
        float y = MathF.Sin(MathF.PI * (x + 0.5f * t));
        y += 0.5f * MathF.Sin(2f * MathF.PI * (x + t));
        return y * (2f / 3f);
    }

    static float Ripple(float x, float t)
    {
        float d = MathF.Abs(x);
        float y = MathF.Sin(MathF.PI * (4f * d - t));
        return y / (1f + 10f * d);
    }
}
