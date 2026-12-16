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

    // TODO: FunctionName と番号がそろうように、3 つの関数を並べる
    static Function[] functions = { Wave, Wave, Wave };

    public static Function GetFunction(FunctionName name)
    {
        // TODO: name を番号に直して、配列から 1 つ選ぶ
        return functions[0];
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
