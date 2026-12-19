Show("東の扇形", new Vector3(0f, 3f, 0f),
    new Vector3(6.928f, 3f, 4f), new Vector3(6.928f, 3f, -4f));
Show("離れたセルの扇形", new Vector3(-34.64f, 6f, 30f),
    new Vector3(-27.712f, 6f, 26f), new Vector3(-34.64f, 6f, 22f));

ShowAddress(8f, 0f, 12f);
ShowAddress(8f, 9f, 12f);
ShowAddress(8f, 3f, 1036f);
ShowAddress(-4f, 3f, 12f);
ShowAddress(-3f, 3f, -8f);
ShowAddress(1300f, 3f, 1020f);
ShowAddress(-1028f, 3f, -1023f);

static void Show(string name, Vector3 center, Vector3 v1, Vector3 v5)
{
    Vector3 p = Feature.GetCandidate(center, v1, v5);
    Console.WriteLine($"[{name}]");
    Print($"候補 {p.x:F2} {p.y:F2} {p.z:F2}");
    // 高さ 2 の建物を置く
    Vector3 placed = Feature.PlaceOnGround(p, 2f);
    Print($"原点 {placed.x:F2} {placed.y:F2} {placed.z:F2}");
    Print($"抽選 {HexMetrics.GetHashIndex(p)}");
}

static void ShowAddress(float x, float y, float z)
{
    Vector3 position = new Vector3(x, y, z);
    Print($"[{x:F0} {y:F0} {z:F0}]");
    Print($"抽選 {HexMetrics.GetHashIndex(position)}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

static class Feature
{
    public static Vector3 GetCandidate(
        Vector3 center, Vector3 v1, Vector3 v5)
    {
        return (center + v1 + v5) * (1f / 3f);
    }

    // プレハブの原点は、立方体の中央にある
    public static Vector3 PlaceOnGround(Vector3 position, float height)
    {
        position.y += height * 0.5f;
        return position;
    }
}

static class HexMetrics
{
    public const int HashGridSize = 256;
    public const float HashGridScale = 0.25f;

    // 表の列と行から、一列に並べた配列の番号を求める
    public static int GetHashIndex(Vector3 position)
    {
        int x = (int)(position.x * HashGridScale) % HashGridSize;
        int z = (int)(position.z * HashGridScale) % HashGridSize;
        if (x < 0) x += HashGridSize;
        if (z < 0) z += HashGridSize;
        return x + z * HashGridSize;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct Vector3
{
    public float x, y, z;

    public Vector3(float x, float y, float z)
    {
        this.x = x;
        this.y = y;
        this.z = z;
    }

    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.x + b.x, a.y + b.y, a.z + b.z);

    public static Vector3 operator *(Vector3 a, float scale) =>
        new Vector3(a.x * scale, a.y * scale, a.z * scale);
}
