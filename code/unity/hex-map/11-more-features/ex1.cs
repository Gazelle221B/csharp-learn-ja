// 角の壁は、中心役の点 pivot から、左右のセルの点へ向けて作る
Vector3 pivot = new Vector3(0f, 0f, 0f);
Vector3 left = new Vector3(4f, 3f, 0f);
Vector3 right = new Vector3(0f, 3.6f, 8f);
Show("抽選値 0.49", pivot, left, right, 1, 1, 0.49f);
Show("抽選値 0.50", pivot, left, right, 1, 1, 0.5f);
Show("抽選値 0.75", pivot, left, right, 1, 1, 0.75f);

Vector3 low = new Vector3(4f, 0f, 0f);
Show("左右の標高が違う", pivot, low, right, 0, 1, 0.1f);

Vector3 top = new Vector3(2f, 6f, 2f);
Vector3 side1 = new Vector3(-4f, 3f, 6f);
Vector3 side2 = new Vector3(6f, 2.4f, -8f);
Show("中心役が高い", top, side1, side2, 1, 1, 0f);

static void Show(string name, Vector3 pivot,
    Vector3 left, Vector3 right, int leftLevel, int rightLevel, float e)
{
    Vector3 l = HexMetrics.WallLerp(pivot, left);
    Vector3 r = HexMetrics.WallLerp(pivot, right);
    Console.WriteLine($"[{name}]");
    ShowHeight("左", l.y);
    ShowHeight("右", r.y);
    if (!Tower.Exists(leftLevel, rightLevel, e))
    {
        Console.WriteLine("塔なし");
        return;
    }
    Vector3 position = Tower.GetPosition(l, r);
    Vector3 direction = Tower.GetDirection(l, r);
    Print($"塔 {position.x:F2} {position.y:F2} {position.z:F2}");
    Print($"向き {direction.x:F2} {direction.y:F2} {direction.z:F2}");
}

static void ShowHeight(string name, float y)
{
    Print($"{name} 底 {Clean(y):F2} 上 {HexMetrics.GetWallTop(y):F2}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

// 0 に負の符号が付いても、同じ 0 として表示する
static float Clean(float value) =>
    MathF.Abs(value) < 0.00001f ? 0f : value;

static class HexMetrics
{
    public const float WallHeight = 4f;
    public const float WallYOffset = -1f;
    public const float WallElevationOffset = 1f / 3f;

    public static Vector3 WallLerp(Vector3 near, Vector3 far)
    {
        near.x += (far.x - near.x) * 0.5f;
        near.z += (far.z - near.z) * 0.5f;
        float fraction = near.y < far.y
            ? WallElevationOffset : 1f - WallElevationOffset;
        near.y += (far.y - near.y) * fraction + WallYOffset;
        return near;
    }

    public static float GetWallTop(float baseY) => baseY + WallHeight;
}

static class Tower
{
    const float WallTowerThreshold = 0.5f;

    public static bool Exists(int leftLevel, int rightLevel, float e)
    {
        return leftLevel == rightLevel && e < WallTowerThreshold;
    }

    public static Vector3 GetPosition(Vector3 left, Vector3 right)
    {
        return (left + right) * 0.5f;
    }

    public static Vector3 GetDirection(Vector3 left, Vector3 right)
    {
        Vector3 direction = right - left;
        direction.y = 0f;
        return direction;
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

    public static Vector3 operator -(Vector3 a, Vector3 b) =>
        new Vector3(a.x - b.x, a.y - b.y, a.z - b.z);

    public static Vector3 operator *(Vector3 a, float scale) =>
        new Vector3(a.x * scale, a.y * scale, a.z * scale);
}
