Console.WriteLine("[画像の中の場所]");
Vector2 uv = new Vector2(0.375f, 0.75f);
ShowUV("地 1回", uv, new Vector4(1, 1, 0, 0));
ShowUV("地 右へ0.25", uv, new Vector4(1, 1, 0.25f, 0));
ShowUV("傷 4回と2回", uv, new Vector4(4, 2, 0, 0));
ShowUV("傷 2回で左下へ", uv, new Vector4(2, 2, -0.875f, -1.75f));

Console.WriteLine("[傷で変えた色]");
Vector3 color = new Vector3(0.25f, 0.64f, 0.09f);
ShowColor("明るい傷", color, 0.75f, 0.5f, 0.8f);
ShowColor("暗い傷", color, 0.25f, 0.5f, 0.8f);
ShowColor("傷の赤0.5", color, 0.5f, 0.5f, 0.8f);
ShowColor("マスク0", color, 0.75f, 0.5f, 0);
ShowColor("一番明るく", color, 1, 1, 1);
ShowColor("一番暗く", color, 0, 1, 1);

Console.WriteLine("[傷で変えた滑らかさ]");
ShowSmoothness("滑らかに", 0.4f, 0.75f, 0.5f, 0.8f);
ShowSmoothness("粗く", 0.4f, 0.25f, 0.5f, 0.8f);
ShowSmoothness("そのまま", 0.4f, 0.5f, 0.5f, 0.8f);

Console.WriteLine("[溝に傷を重ねた向き]");
Vector3 front = new Vector3(0, 0, 1), groove = new Vector3(0.6f, 0, 0.8f);
Vector3 scratch = new Vector3(0.48f, 0.64f, 0.6f);
ShowVector("平らな傷", Surface.AddDetail(groove, front, 1, 1));
ShowVector("平らな溝", Surface.AddDetail(front, scratch, 1, 1));
ShowVector("両方", Surface.AddDetail(groove, scratch, 1, 1));
ShowVector("弱い傷", Surface.AddDetail(groove, scratch, 0.5f, 0.8f));
ShowVector("マスク0", Surface.AddDetail(groove, scratch, 1, 0));

Console.WriteLine("[世界の向き]");
Vector3 right = new Vector3(1, 0, 0), up = new Vector3(0, 1, 0);
Vector3 back = new Vector3(0, 0, -1), tilt = new Vector3(0.48f, 0.64f, 0.6f);
ShowVector("右へ傾く", Surface.ToWorld(groove, back, right, -1));
ShowVector("上へも傾く", Surface.ToWorld(tilt, back, right, -1));
ShowVector("板を寝かせる", Surface.ToWorld(tilt, up, right, -1));
ShowVector("板を右へ向ける", Surface.ToWorld(tilt, right, front, -1));
ShowVector("鏡写し", Surface.ToWorld(tilt, back, right, 1));
ShowVector("直角でない接線", Surface.ToWorld(groove, front,
    new Vector3(0.8f, 0, 0.6f), 1));
ShowVector("長さが違う二本", Surface.ToWorld(groove, back * 0.5f,
    right * 2, -1));

static void ShowUV(string name, Vector2 uv, Vector4 st)
{
    Vector2 result = Surface.GetUV(uv, st);
    Print($"{name} {result.X:F3},{result.Y:F3}");
}

static void ShowColor(string name, Vector3 color, float detail,
    float strength, float mask) =>
    ShowVector(name, Surface.ApplyToColor(color, detail, strength, mask));

static void ShowSmoothness(string name, float smoothness, float detail,
    float strength, float mask)
{
    float result =
        Surface.ApplyToSmoothness(smoothness, detail, strength, mask);
    Print($"{name} {result:F3}");
}

static void ShowVector(string name, Vector3 value) =>
    Console.WriteLine($"{name}\n {value}");

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

static class Surface
{
    // st の X と Y が繰り返しの回数、Z と W がずらす量
    public static Vector2 GetUV(Vector2 uv, Vector4 st)
    {
        float x = uv.X * st.X + st.Z, y = uv.Y * st.Y + st.W;
        return new Vector2(x - MathF.Floor(x), y - MathF.Floor(y));
    }

    // detail は傷の画像の値（0〜1）、mask はマスクの青
    static float Apply(float value, float detail, float strength, float mask)
    {
        float signed = (detail * 2 - 1) * strength;
        float target = signed < 0 ? 0 : 1;
        return value + (target - value) * (MathF.Abs(signed) * mask);
    }

    public static Vector3 ApplyToColor(Vector3 color, float detail,
        float strength, float mask)
    {
        float r = Apply(MathF.Sqrt(color.X), detail, strength, mask);
        float g = Apply(MathF.Sqrt(color.Y), detail, strength, mask);
        float b = Apply(MathF.Sqrt(color.Z), detail, strength, mask);
        return new Vector3(r * r, g * g, b * b);
    }

    public static float ApplyToSmoothness(float smoothness, float detail,
        float strength, float mask)
    {
        return Apply(smoothness, detail, strength, mask);
    }

    // どちらの向きも、画像の右・画像の上・板の正面の順
    public static Vector3 AddDetail(Vector3 normal, Vector3 detailNormal,
        float detailScale, float mask)
    {
        Vector3 detail = ScaleNormal(detailNormal, detailScale * mask);
        return BlendNormalRNM(normal, detail);
    }

    // normalTS を、板の正面・接線・符号から世界の向きに直す
    public static Vector3 ToWorld(Vector3 normalTS, Vector3 normal,
        Vector3 tangent, float sign)
    {
        normal = normal.Normalize();
        tangent = tangent.Normalize();
        Vector3 bitangent = Vector3.Cross(normal, tangent) * sign;
        return (tangent * normalTS.X + bitangent * normalTS.Y
            + normal * normalTS.Z).Normalize();
    }

    // 右と上への傾きを scale 倍して、長さを 1 に戻す
    static Vector3 ScaleNormal(Vector3 n, float scale) =>
        new Vector3(n.X * scale, n.Y * scale, n.Z).Normalize();

    // a の斜面の上に、b の傾きを乗せる。Core RP と同じ式
    static Vector3 BlendNormalRNM(Vector3 a, Vector3 b)
    {
        Vector3 t = new Vector3(a.X, a.Y, a.Z + 1);
        Vector3 u = new Vector3(-b.X, -b.Y, b.Z);
        float dot = t.X * u.X + t.Y * u.Y + t.Z * u.Z;
        return t * (dot / t.Z) + u * -1;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector2(float X, float Y);
record struct Vector4(float X, float Y, float Z, float W);
record struct Vector3(float X, float Y, float Z)
{
    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.X + b.X, a.Y + b.Y, a.Z + b.Z);
    public static Vector3 operator *(Vector3 a, float scale) =>
        new Vector3(a.X * scale, a.Y * scale, a.Z * scale);
    public static Vector3 Cross(Vector3 a, Vector3 b) =>
        new Vector3(a.Y * b.Z - a.Z * b.Y, a.Z * b.X - a.X * b.Z,
            a.X * b.Y - a.Y * b.X);

    public Vector3 Normalize() =>
        this * (1 / MathF.Sqrt(X * X + Y * Y + Z * Z));

    // 0 のときに -0.000 と出ないように、0 を足して表示する
    public override string ToString() =>
        FormattableString.Invariant($"{X + 0f:F3} {Y + 0f:F3} {Z + 0f:F3}");
}
