Vector3 min = new Vector3(-4, 0, -3), max = new Vector3(4, 3, 3);
Probe room = new Probe(new Vector3(0, 1.5f, 0), min, max, true, 1);
Probe corner = new Probe(new Vector3(1, 1, -1), min, max, true, 1);
Probe noBox = new Probe(new Vector3(0, 1.5f, 0), min, max, false, 1);
Vector3 floor = new Vector3(2, 0, 1);

Show("右へ", room, floor, new Vector3(1, 0, 0));
Show("左上へ", room, floor, new Vector3(-0.6f, 0.8f, 0));
Show("手前の上へ", room, floor, new Vector3(0, 0.28f, -0.96f));
Show("奥の上へ", room, floor, new Vector3(0, 0.28f, 0.96f));
Show("三つの軸", room, floor, new Vector3(0.8f, 0.36f, 0.48f));
Show("下へ", room, new Vector3(-1, 2, 1), new Vector3(0.6f, -0.8f, 0));
Show("ずれたプローブ", corner, floor, new Vector3(1, 0, 0));
Show("オフ", noBox, floor, new Vector3(-0.6f, 0.8f, 0));

// 左右に並べて、少し重ねた二つの箱
Probe a = new Probe(new Vector3(-2, 1, 0), new Vector3(-5, -2, -3),
    new Vector3(2, 4, 3), true, 2);
Probe b = new Probe(new Vector3(2, 1, 0), new Vector3(-2, -2, -3),
    new Vector3(5, 4, 3), true, 2);
Console.WriteLine("[混ぜる重み]");
foreach (float x in new[] { -4.5f, -2, -0.5f, 0, 1, 4, 7 })
    ShowBlend(new Vector3(x, 1, 0));
ShowBlend(new Vector3(0, 3.5f, 0));
ShowBlend(new Vector3(0, -1.5f, 0));
ShowBlend(new Vector3(-2, 1, -2.5f));
ShowBlend(new Vector3(2, 1, 2.5f));

static void Show(string name, Probe probe, Vector3 position, Vector3 direction)
{
    Console.WriteLine($"[{name}]");
    Print($"{probe.BoxProject(direction, position)}");
}

void ShowBlend(Vector3 p)
{
    var (first, second, sky) = Probe.Blend(a.GetWeight(p), b.GetWeight(p));
    Print($"({p.X},{p.Y},{p.Z})");
    Print($"重み {first:F2} {second:F2} {sky:F2}");
    Print($"色 {first * 0.8f + second * 0.3f + sky * 0.1f:F3}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

record Probe(Vector3 Position, Vector3 Min, Vector3 Max, bool UseBox,
    float BlendDistance)
{
    // 一つの軸で、向きを何倍すると壁に当たるか
    static float GetFactor(float direction, float position, float min,
        float max)
    {
        // TODO: 進む側の壁までの距離を、向きで割る。進まない軸は 100000
        return 1;
    }

    public Vector3 BoxProject(Vector3 d, Vector3 p)
    {
        float x = GetFactor(d.X, p.X, Min.X, Max.X);
        float y = GetFactor(d.Y, p.Y, Min.Y, Max.Y);
        float z = GetFactor(d.Z, p.Z, Min.Z, Max.Z);
        // TODO: オンのときだけ、最初にぶつかる点を、プローブから見た向きにする
        return d;
    }

    public float GetWeight(Vector3 p)
    {
        // TODO: 箱の面までの一番近い距離から、0〜1 の重みを求める
        return 1;
    }

    // 二つのプローブと、空の重み
    public static (float, float, float) Blend(float first, float second)
    {
        // TODO: 合計が 1 を超えたらそろえ、足りなければ空で埋める
        return (first, second, 0);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public override string ToString() =>
        FormattableString.Invariant($"{X + 0:F2},{Y + 0:F2},{Z + 0:F2}");
}
