// 調べる場所から候補の点への差を、X と Z の順に並べる
Show("近い二点", new[] { -0.3f, -0.4f, 0.48f, -0.2f, -0.6f, 0.5f });
Show("逆の順に混ぜる", new[] { -0.6f, 0.5f, 0.48f, -0.2f, -0.3f, -0.4f });
Show("離れた二点", new[] { 0.1f, -0.2f, 0.5f, 0.6f });
Show("すぐ近くの三点", new[] { 0.01f, 0.02f, -0.02f, 0.01f, 0f, -0.03f });

static void Show(string name, float[] differences)
{
    Sample sum = new Sample();
    Sample poly = new Sample { v = 2f };
    for (int i = 0; i < differences.Length; i += 2)
    {
        Sample sample = GetDistance(differences[i], differences[i + 1]);
        sum = AddExp(sum, sample);
        poly = MixPoly(poly, sample);
    }
    Sample exp = FinishExp(sum);

    Console.WriteLine($"[{name}]");
    Print("指数の合計", exp);
    Print("仕上げ", GetSmoothstep(exp));
    Print("多項式", poly);
    Print("仕上げ", GetSmoothstep(poly));
}

// 距離を exp で重みに変え、重みと、重みを掛けた傾きを合計する
static Sample AddExp(Sample sum, Sample sample)
{
    float weight = MathF.Exp(-10f * sample.v);
    sum.v += weight;
    sum.dx += weight * sample.dx;
    sum.dz += weight * sample.dz;
    return sum;
}

// 重みの合計を距離へ戻し、傾きを平均にする
static Sample FinishExp(Sample sum)
{
    return new Sample
    {
        v = MathF.Log(sum.v) / -10f,
        dx = sum.dx / sum.v,
        dz = sum.dz / sum.v
    };
}

// 前の結果 a と次の距離 b のうち、小さい方を丸めて選ぶ
static Sample MixPoly(Sample a, Sample b)
{
    const float s = 0.25f;
    Sample min = b.v < a.v ? b : a;
    float h = MathF.Max(0f, 1f - MathF.Abs(a.v - b.v) / s);
    float sign = a.v <= b.v ? 1f : -1f;
    min.v -= s * h * h / 4f;
    min.dx -= sign * (a.dx - b.dx) * h / 2f;
    min.dz -= sign * (a.dz - b.dz) * h / 2f;
    return min;
}

// 0 より大きく 1 より小さい所だけを、両端で水平になる曲線へ通す
static Sample GetSmoothstep(Sample s)
{
    if (s.v <= 0f || s.v >= 1f) return new Sample();
    float slope = 6f * s.v * (1f - s.v);
    return new Sample
    {
        v = s.v * s.v * (3f - 2f * s.v),
        dx = s.dx * slope,
        dz = s.dz * slope
    };
}

static Sample GetDistance(float x, float z)
{
    float v = MathF.Sqrt(x * x + z * z);
    return new Sample { v = v, dx = -x / v, dz = -z / v };
}

static void Print(string name, Sample s)
{
    Console.WriteLine($"{name} {Round(s.v)}");
    Console.WriteLine($" 傾き {Round(s.dx)} {Round(s.dz)}");
}

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.00001f ? 0f : value):F3}");

// 距離と、X・Z を動かしたときの傾き
struct Sample
{
    public float v, dx, dz;
}
