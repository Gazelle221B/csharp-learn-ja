Vector3 right = new Vector3(1, 0, 0), left = new Vector3(-1, 0, 0);
Vector3 top = new Vector3(0, 1, 0), bottom = new Vector3(0, -1, 0);
Vector3 back = new Vector3(0, 0, 1), front = new Vector3(0, 0, -1);
Vector3 rightUp = new Vector3(0.6f, 0.8f, 0);
Vector3 slope = new Vector3(0.48f, 0.6f, 0.64f);

Console.WriteLine("[UV]");
ShowUV("+X", right);
ShowUV("-X", left);
ShowUV("+Y", top);
ShowUV("-Y", bottom);
ShowUV("+Z", back);
ShowUV("-Z", front);

Triplanar one = new Triplanar(0.5f, false), two = new Triplanar(0.5f, true);
Vector3 mixed = new Vector3(0.288f, 0.712f, 0);
Console.WriteLine("[色]");
ShowColor("上 オフ", one, top, top);
ShowColor("上 オン", two, top, top);
ShowColor("横 オン", two, right, right);
ShowColor("横 オン 確認用", two, right, top);
ShowColor("手前 オン", two, front, back);
ShowColor("下 オン", two, bottom, top);
ShowColor("右上 オン", two, rightUp, mixed);
ShowColor("奥の上 オン", two, new Vector3(0, 0.8f, 0.6f),
    new Vector3(0, 0.712f, 0.288f));
ShowColor("右下 オン", two, new Vector3(0.6f, -0.8f, 0), mixed);

Vector3 tilt = new Vector3(0.48f, 0.36f, 0.8f);
Vector3 plain = new Vector3(0, 0, 1);
Vector3 all = new Vector3(0.162f, 0.374f, 0.464f);
Console.WriteLine("[法線]");
ShowNormal("+X", right, right, tilt, tilt, tilt);
ShowNormal("-X", left, right, tilt, tilt, tilt);
ShowNormal("+Y", top, top, tilt, tilt, tilt);
ShowNormal("-Y", bottom, top, tilt, tilt, tilt);
ShowNormal("+Z", back, back, tilt, tilt, tilt);
ShowNormal("-Z", front, back, tilt, tilt, tilt);
ShowNormal("平らな画像", slope, all, plain, plain, plain);
ShowNormal("斜め", slope, all, tilt, new Vector3(0.6f, 0, 0.8f),
    new Vector3(0, -0.6f, 0.8f));

static void ShowUV(string name, Vector3 normal)
{
    Triplanar triplanar = new Triplanar(0.5f, false);
    UV uv = triplanar.GetUV(new Vector3(3, 2, 1), normal);
    Vector2 a = uv.X, b = uv.Y, c = uv.Z;
    Console.WriteLine(name);
    Print($"{a.X:F1},{a.Y:F1} {b.X:F1},{b.Y:F1} {c.X:F1},{c.Y:F1}");
}

static void ShowColor(string name, Triplanar triplanar, Vector3 normal,
    Vector3 weights)
{
    Vector3 color = triplanar.GetColor(normal, weights,
        new Vector3(0.8f, 0.2f, 0.2f), new Vector3(0.2f, 0.8f, 0.2f));
    Console.WriteLine(name);
    Print($"{color.X:F3} {color.Y:F3} {color.Z:F3}");
}

static void ShowNormal(string name, Vector3 normal, Vector3 weights,
    Vector3 x, Vector3 y, Vector3 z)
{
    Vector3 result = Triplanar.GetNormal(normal, weights, x, y, z);
    Console.WriteLine(name);
    Print($"{result.X:F3} {result.Y:F3} {result.Z:F3}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

record UV(Vector2 X, Vector2 Y, Vector2 Z);

record Triplanar(float MapScale, bool SeparateTop)
{
    // 裏返る向きは −1、ほかは 1 を、X・Y・Z の順に並べる
    static Vector3 GetSigns(Vector3 normal)
    {
        return new Vector3(normal.X < 0 ? -1 : 1, normal.Y < 0 ? -1 : 1,
            normal.Z >= 0 ? -1 : 1);
    }

    public UV GetUV(Vector3 position, Vector3 normal)
    {
        Vector3 sign = GetSigns(normal);
        Vector3 p = position * MapScale;
        return new UV(new Vector2(p.Z * sign.X, p.Y + 0.5f),
            new Vector2(p.X * sign.Y, p.Z),
            new Vector2(p.X * sign.Z + 0.5f, p.Y));
    }

    // side は元の画像の色、top は上の面用の画像の色
    public Vector3 GetColor(Vector3 normal, Vector3 weights, Vector3 side,
        Vector3 top)
    {
        Vector3 colorY = SeparateTop && normal.Y > 0 ? top : side;
        return side * weights.X + colorY * weights.Y + side * weights.Z;
    }

    // x・y・z は、3つの向きで読んだ法線マップの傾き
    public static Vector3 GetNormal(Vector3 normal, Vector3 weights,
        Vector3 x, Vector3 y, Vector3 z)
    {
        Vector3 sign = GetSigns(normal);
        x.X *= sign.X;
        y.X *= sign.Y;
        z.X *= sign.Z;
        Vector3 worldX = AddTilt(x, normal.ToZYX()).ToZYX();
        Vector3 worldY = AddTilt(y, normal.ToXZY()).ToXZY();
        Vector3 worldZ = AddTilt(z, normal);
        Vector3 sum = worldX * weights.X + worldY * weights.Y
            + worldZ * weights.Z;
        return sum.Normalize();
    }

    // Whiteout ブレンド。X と Y は足し、Z は掛ける
    static Vector3 AddTilt(Vector3 tilt, Vector3 surface) =>
        new Vector3(tilt.X + surface.X, tilt.Y + surface.Y,
            tilt.Z * surface.Z);
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector2(float X, float Y);

record struct Vector3(float X, float Y, float Z)
{
    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.X + b.X, a.Y + b.Y, a.Z + b.Z);

    public static Vector3 operator *(Vector3 a, float b) =>
        new Vector3(a.X * b, a.Y * b, a.Z * b);

    // 成分の順番を並べ替える
    public Vector3 ToZYX() => new Vector3(Z, Y, X);
    public Vector3 ToXZY() => new Vector3(X, Z, Y);

    public Vector3 Normalize() =>
        this * (1 / MathF.Sqrt(X * X + Y * Y + Z * Z));
}
