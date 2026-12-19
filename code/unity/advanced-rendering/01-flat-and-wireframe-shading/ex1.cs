Vector3 p0 = new Vector3(1, 0, 2);
Vector3 p1 = new Vector3(1, 2, 3.5f);
Vector3 p2 = new Vector3(4, 0, 6);
Vector3 here = new Vector3(2, 0.5f, 3.7083333f);
Vector3 toRight = new Vector3(0.03f, 0, 0.04f);
Vector3 toBelow = new Vector3(0, -0.04f, -0.03f);
Vector3 camera = new Vector3(6, 3, -4), behind = new Vector3(-5, 1, 9);

Pixel slope = new Pixel(here, here + toRight, here + toBelow);
Pixel flipped = new Pixel(here, here + toRight, here - toBelow);
Pixel floor = new Pixel(new Vector3(0, 0, 0), new Vector3(1, 0, 0),
    new Vector3(0, 0, 1));
Pixel ceiling = new Pixel(new Vector3(0, 5, 0), new Vector3(1, 5, 0),
    new Vector3(0, 5, 1));

Console.WriteLine("[差]");
Show("坂", slope.GetFlatNormal(camera));
Show("上下逆", flipped.GetFlatNormal(camera));
Show("裏から", slope.GetFlatNormal(behind));
Show("左から", flipped.GetFlatNormal(here + new Vector3(-1, 0, 0)));
Show("奥から", flipped.GetFlatNormal(here + new Vector3(0, 0, 1)));
Show("床", floor.GetFlatNormal(new Vector3(3, 0, 0)));
Show("天井", ceiling.GetFlatNormal(new Vector3(1, 2, 1)));

Console.WriteLine("[三角形]");
Show("坂", Triangle.GetNormal(p0, p1, p2));
Show("逆回り", Triangle.GetNormal(p0, p2, p1));

static void Show(string name, Vector3 normal) =>
    Console.WriteLine($"{name} {normal}");

// 自分の画素と、右隣、下隣の画素に写った世界の位置
record Pixel(Vector3 Position, Vector3 Right, Vector3 Below)
{
    public Vector3 GetFlatNormal(Vector3 camera)
    {
        Vector3 dpdx = Right - Position;
        Vector3 dpdy = Below - Position;
        Vector3 normal = Vector3.Cross(dpdy, dpdx).Normalized();
        bool isBack = Vector3.Dot(normal, camera - Position) < 0;
        return isBack ? normal * -1 : normal;
    }
}

static class Triangle
{
    public static Vector3 GetNormal(Vector3 p0, Vector3 p1, Vector3 p2)
    {
        return Vector3.Cross(p1 - p0, p2 - p0).Normalized();
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.X + b.X, a.Y + b.Y, a.Z + b.Z);
    public static Vector3 operator -(Vector3 a, Vector3 b) =>
        new Vector3(a.X - b.X, a.Y - b.Y, a.Z - b.Z);
    public static Vector3 operator *(Vector3 a, float scale) =>
        new Vector3(a.X * scale, a.Y * scale, a.Z * scale);

    public static float Dot(Vector3 a, Vector3 b) =>
        a.X * b.X + a.Y * b.Y + a.Z * b.Z;
    public static Vector3 Cross(Vector3 a, Vector3 b) => new Vector3(
        a.Y * b.Z - a.Z * b.Y,
        a.Z * b.X - a.X * b.Z,
        a.X * b.Y - a.Y * b.X);

    public Vector3 Normalized() => this * (1 / MathF.Sqrt(Dot(this, this)));

    // ごく小さい計算のずれと負の 0 を、0 にそろえる
    static float Zero(float x) => MathF.Abs(x) < 0.0001f ? 0 : x;

    public override string ToString() => FormattableString.Invariant(
        $"{Zero(X):F2},{Zero(Y):F2},{Zero(Z):F2}");
}
