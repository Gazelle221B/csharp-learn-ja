// 計算しやすくした座標。0.8 倍の角(X は約 6.928、Z は ±4)とは違う
ShowEdge("東の辺", new Vector3(6f, 3f, 4.5f), new Vector3(6f, 3f, -4.5f));
ShowEdge("北東の辺", new Vector3(0f, 6f, 9f), new Vector3(6f, 6f, 4.5f));

Print($"[三角形の枚数]");
Print($"中心 {HexMetrics.CountCenterTriangles()}");
Print($"差0 {HexMetrics.CountBridgeTriangles(1, 1)}");
Print($"下り1 {HexMetrics.CountBridgeTriangles(2, 1)}");
Print($"上り1 {HexMetrics.CountBridgeTriangles(1, 2)}");
Print($"差2 {HexMetrics.CountBridgeTriangles(0, 2)}");

Vector3 low = new Vector3(0f, 0f, 0f);
Vector3 high = new Vector3(6f, 6f, 0f);
Vector3 side = new Vector3(3f, 9f, -6f);
ShowBoundary("0から2へ", low, 0, high, 2);
ShowBoundary("0から3へ", low, 0, side, 3);
ShowBoundary("3から1へ", side, 3, high, 1);

static void ShowEdge(string name, Vector3 corner1, Vector3 corner2)
{
    EdgeVertices e = new EdgeVertices(corner1, corner2);
    Console.WriteLine($"[{name}]");
    foreach (Vector3 v in new[] { e.V1, e.V2, e.V3, e.V4 })
        Print($"{v.x:F2} {v.y:F2} {v.z:F2}");
}

static void ShowBoundary(
    string name, Vector3 begin, int beginLevel, Vector3 end, int endLevel)
{
    Vector3 p = HexMetrics.GetBoundary(begin, beginLevel, end, endLevel);
    Console.WriteLine($"[標高{name}]");
    Print($"{p.x:F2} {p.y:F2} {p.z:F2}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

struct EdgeVertices
{
    public Vector3 V1, V2, V3, V4;

    public EdgeVertices(Vector3 corner1, Vector3 corner2)
    {
        V1 = corner1;
        V2 = Vector3.Lerp(corner1, corner2, 1f / 3f);
        V3 = Vector3.Lerp(corner1, corner2, 2f / 3f);
        V4 = corner2;
    }
}

static class HexMetrics
{
    public const int TerraceSteps = 5;

    public static int CountCenterTriangles()
    {
        return 6 * 3;
    }

    public static int CountBridgeTriangles(int elevation1, int elevation2)
    {
        int strip = 3 * 2;
        bool slope = Math.Abs(elevation1 - elevation2) == 1;
        return slope ? TerraceSteps * strip : strip;
    }

    public static Vector3 GetBoundary(
        Vector3 begin, int beginLevel, Vector3 end, int endLevel)
    {
        float t = 1f / Math.Abs(endLevel - beginLevel);
        return Vector3.Lerp(Perturb(begin), Perturb(end), t);
    }

    // 計算用のゆらぎ。位置によって、ずらす量が変わる
    public static Vector3 Perturb(Vector3 position)
    {
        float x = position.x > 2.5f ? 2f : 0f;
        float z = position.z < -1f ? -3f : 0f;
        return new Vector3(position.x + x, position.y, position.z + z);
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

    public static Vector3 Lerp(Vector3 a, Vector3 b, float t) =>
        new Vector3(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t,
            a.z + (b.z - a.z) * t);
}
