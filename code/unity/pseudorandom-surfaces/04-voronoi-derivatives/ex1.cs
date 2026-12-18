// 並んでいるのは、調べる場所から候補の点への差
Show("近い点が先", new[]
{
    new float3(-0.3f, 0f, -0.4f),
    new float3(0.6f, 0.2f, -0.5f),
    new float3(0.2f, -0.6f, 0.3f),
    new float3(0.6f, -0.6f, 0.4f)
});
Show("近い点が後", new[]
{
    new float3(0.5f, -0.6f, 0.4f),
    new float3(-0.4f, 0.5f, 0.2f),
    new float3(0.1f, 0.2f, -0.3f)
});
Show("点と同じ場所", new[]
{
    new float3(0.7f, 0.2f, 0.1f),
    new float3(0f, 0f, 0f)
});
Show("二番目が遠い", new[]
{
    new float3(0.2f, -0.1f, 0.6f),
    new float3(-0.9f, 0.8f, 0.3f)
});
Show("同じ距離の二点", new[]
{
    new float3(0.2f, -0.4f, 0.4f),
    new float3(0.4f, 0.2f, -0.4f)
});

static void Show(string name, float3[] differences)
{
    Sample far = new Sample { v = 2f };
    VoronoiData data = new VoronoiData { a = far, b = far };
    foreach (float3 difference in differences)
        data = UpdateVoronoiData(data, GetDistance(difference));
    Sample f1 = Finish(data.a), f2 = Finish(data.b);

    Console.WriteLine($"[{name}]");
    Print("F1", f1);
    Print("F2", f2);
    Print("F2 - F1", new Sample
    {
        v = f2.v - f1.v,
        dx = f2.dx - f1.dx,
        dy = f2.dy - f1.dy,
        dz = f2.dz - f1.dz
    });
}

static Sample GetDistance(float3 p)
{
    Sample s = new Sample();
    s.v = MathF.Sqrt(p.x * p.x + p.y * p.y + p.z * p.z);
    if (s.v > 0f)
    {
        s.dx = -p.x / s.v;
        s.dy = -p.y / s.v;
        s.dz = -p.z / s.v;
    }
    return s;
}

// data.a が一番近い標本、data.b が二番目
static VoronoiData UpdateVoronoiData(VoronoiData data, Sample sample)
{
    if (sample.v < data.a.v)
    {
        data.b = data.a;
        data.a = sample;
    }
    else if (sample.v < data.b.v)
    {
        data.b = sample;
    }
    return data;
}

// 1 以上の距離は 1 で止める。止めた所では高さが変わらない
static Sample Finish(Sample s) => s.v < 1f ? s : new Sample { v = 1f };

static void Print(string name, Sample s)
{
    Console.WriteLine($"{name} {Round(s.v)}");
    Console.WriteLine($" {Round(s.dx)} {Round(s.dy)} {Round(s.dz)}");
}

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.00001f ? 0f : value):F3}");

// 距離と、三方向の傾き
struct Sample
{
    public float v, dx, dy, dz;
}

struct VoronoiData
{
    public Sample a, b;
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct float3
{
    public float x, y, z;

    public float3(float x, float y, float z)
    {
        this.x = x;
        this.y = y;
        this.z = z;
    }
}
