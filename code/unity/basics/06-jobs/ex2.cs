// 子を付ける向きです。上・右・左・前・後ろの順に並べます。
float3[] directions =
{
    new float3(0f, 1f, 0f), new float3(1f, 0f, 0f), new float3(-1f, 0f, 0f),
    new float3(0f, 0f, 1f), new float3(0f, 0f, -1f),
};

// レベル 0 から 2 までの部品を作り、向きだけを先に入れておく
FractalPart[][] parts = new FractalPart[3][];
for (int li = 0, length = 1; li < parts.Length; li++, length *= 5)
{
    parts[li] = new FractalPart[length];
    for (int i = 0; i < length; i++)
    {
        parts[li][i].direction = directions[i % 5];
    }
}

// 最初の球は原点に置き、直径を 1 とする
parts[0][0].worldPosition = new float3(0f, 0f, 0f);
float scale = 1f;
for (int li = 1; li < parts.Length; li++)
{
    scale *= 0.5f;
    for (int i = 0; i < parts[li].Length; i++)
    {
        Execute(parts[li - 1], parts[li], scale, i);
    }
}

Show(1, 1);
Show(2, 0);
Show(2, 5);
Show(2, 7);
Show(2, 13);

static void Execute(
    FractalPart[] parents, FractalPart[] parts, float scale, int i)
{
    FractalPart parent = parents[i / 5];
    FractalPart part = parts[i];
    // 中心どうしの距離は、親の半径 scale と子の半径 0.5 * scale の和
    part.worldPosition =
        parent.worldPosition + 1.5f * scale * part.direction;
    // part はコピーなので、配列に書き戻す
    parts[i] = part;
}

void Show(int level, int i)
{
    float3 p = parts[level][i].worldPosition;
    Console.WriteLine($"レベル {level} の {i} 番");
    Console.WriteLine(FormattableString.Invariant(
        $"({p.x:F3}, {p.y:F3}, {p.z:F3})"));
}

struct FractalPart
{
    public float3 direction, worldPosition;
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
// 足し算と、数との掛け算だけができます。
struct float3
{
    public float x, y, z;

    public float3(float x, float y, float z)
    {
        this.x = x;
        this.y = y;
        this.z = z;
    }

    public static float3 operator +(float3 a, float3 b) =>
        new float3(a.x + b.x, a.y + b.y, a.z + b.z);

    public static float3 operator *(float s, float3 v) =>
        new float3(s * v.x, s * v.y, s * v.z);

    public static float3 operator *(float3 v, float s) => s * v;
}
