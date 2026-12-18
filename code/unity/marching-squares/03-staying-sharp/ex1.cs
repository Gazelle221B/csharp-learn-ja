// 法線の向きは、右を 0 度、上を 90 度として渡す
Show("まっすぐ", Direction(0f), Direction(0f));
Show("ほぼまっすぐ", Direction(0f), Direction(0.5f));
Show("ゆるい曲がり", Direction(90f), Direction(120f));
Show("広い角", Direction(80f), Direction(140f));
Show("直角", Direction(45f), Direction(135f));
Show("とがった角", Direction(200f), Direction(330f));
// 60 度の上限と、内積がちょうど同じになる向き
Vector2 limit = Direction(60f);
Show("上限ちょうど", Direction(0f), new Vector2(-limit.x, limit.y));
Show("針のような角", Direction(90f), Direction(269.9f));
Show("法線が無い", Direction(0f), new Vector2(0f, 0f));

static void Show(string title, Vector2 n1, Vector2 n2)
{
    Console.WriteLine($"[{title}]");
    Console.WriteLine($"内積 {Format(GetCornerDot(n1, n2))}");
    string line = "";
    foreach (float maxFeatureAngle in new[] { 60f, 135f, 180f })
    {
        bool sharp = IsSharpFeature(n1, n2, maxFeatureAngle);
        line += $"{maxFeatureAngle}:{(sharp ? "角" : "-")} ";
    }
    Console.WriteLine(line.TrimEnd());
}

static float GetCornerDot(Vector2 n1, Vector2 n2)
{
    return n1.x * -n2.x + n1.y * -n2.y;
}

static bool IsSharpFeature(Vector2 n1, Vector2 n2, float maxFeatureAngle)
{
    // 長さ 0 の法線は「向きが無い」という印
    if (n1.IsZero || n2.IsZero) return false;
    float sharpFeatureLimit = MathF.Cos(maxFeatureAngle * MathF.PI / 180f);
    float dot = GetCornerDot(n1, n2);
    return dot >= sharpFeatureLimit && dot > -0.9999f && dot < 0.9999f;
}

static Vector2 Direction(float degrees)
{
    float radians = degrees * MathF.PI / 180f;
    return new Vector2(MathF.Cos(radians), MathF.Sin(radians));
}

// 0 に負の符号が付いても、同じ 0 として表示する
static string Format(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.0001f ? 0f : value):F2}");

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct Vector2
{
    public float x, y;

    public Vector2(float x, float y)
    {
        this.x = x;
        this.y = y;
    }

    public bool IsZero => x == 0f && y == 0f;
}
