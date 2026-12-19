// 光を焼いた画像。横 4 画素、縦 2 画素で、最初の行が画像の下側
Lightmap lightmap = new Lightmap(new Vector3[,]
{
    {
        new Vector3(0.1f, 0.2f, 0.3f), new Vector3(0.4f, 0.3f, 0.2f),
        new Vector3(0.25f, 0.5f, 0.75f), new Vector3(0.9f, 0.8f, 0.6f)
    },
    {
        new Vector3(0, 0.1f, 0), new Vector3(0.6f, 0.1f, 0.2f),
        new Vector3(0.2f, 0.7f, 0.4f), new Vector3(2, 1.5f, 1)
    }
});
Vector4 wall = new Vector4(0.5f, 0.5f, 0.5f, 0); // 壁の unity_LightmapST
Vector4 box = new Vector4(0.25f, 0.5f, 0, 0.5f); // 箱の unity_LightmapST

Console.WriteLine("[光の画像のUV]");
ShowUV("壁 途中", new Vector2(0.25f, 0.5f), wall);
ShowUV("壁 右上", new Vector2(1, 1), wall);
ShowUV("箱 左下", new Vector2(0, 0), box);
ShowUV("箱 途中", new Vector2(0.5f, 0.25f), box);

Console.WriteLine("[読んだ光]");
ShowLight("左下の角", new Vector2(0, 0));
ShowLight("壁 途中", new Vector2(0.625f, 0.25f));
ShowLight("箱 途中", new Vector2(0.125f, 0.625f));
ShowLight("画素の境目", new Vector2(0.75f, 0.5f));
ShowLight("右上の角", new Vector2(1, 1));

Console.WriteLine("[面の色]");
Vector3 none = new Vector3(0, 0, 0), white = new Vector3(1, 1, 1);
Vector3 quarter = white * 0.25f;
Vector3 paint = new Vector3(0.8f, 0.4f, 0.2f);
Show("本文の例", none, quarter, white * 0.8f, 0, none);
Show("色の付いた光", none, new Vector3(0.25f, 0.5f, 0.75f), paint, 0, none);
Show("金属らしさ0.5", none, white, paint, 0.5f, none);
Show("金属", none, white, paint, 1, none);
Show("直接光も", new Vector3(0.3f, 0.2f, 0.1f), quarter, paint, 0, none);
Show("光る面", none, quarter, paint, 0, new Vector3(0, 1.5f, 0.5f));

static void ShowUV(string name, Vector2 uv, Vector4 st)
{
    Vector2 result = Lightmap.TransformUV(uv, st);
    Console.WriteLine(FormattableString.Invariant(
        $"{name} {result.X:F3},{result.Y:F3}"));
}

void ShowLight(string name, Vector2 uv) =>
    Console.WriteLine($"{name}\n {lightmap.Read(uv)}");

static void Show(string name, Vector3 direct, Vector3 baked, Vector3 color,
    float metallic, Vector3 emission) => Console.WriteLine(
        $"{name}\n {Surface.Add(direct, baked, color, metallic, emission)}");

record Lightmap(Vector3[,] Pixels) // Pixels[行, 列]
{
    // st は unity_LightmapST。X と Y が倍率、Z と W がずらす量
    public static Vector2 TransformUV(Vector2 uv, Vector4 st)
    {
        return new Vector2(uv.X * st.X + st.Z, uv.Y * st.Y + st.W);
    }

    // uv が入る 1 画素の色を返す。隣の画素とは混ぜない
    public Vector3 Read(Vector2 uv)
    {
        int rows = Pixels.GetLength(0), columns = Pixels.GetLength(1);
        int column = Math.Min((int)(uv.X * columns), columns - 1);
        int row = Math.Min((int)(uv.Y * rows), rows - 1);
        return Pixels[row, column];
    }
}

static class Surface
{
    // direct は直接光の反射、baked は光の画像から読んだ光
    public static Vector3 Add(Vector3 direct, Vector3 baked, Vector3 color,
        float metallic, Vector3 emission)
    {
        Vector3 diffuse = color * (0.96f * (1 - metallic));
        return direct + baked * diffuse + emission;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector2(float X, float Y);
record struct Vector4(float X, float Y, float Z, float W);
record struct Vector3(float X, float Y, float Z)
{
    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.X + b.X, a.Y + b.Y, a.Z + b.Z);
    public static Vector3 operator *(Vector3 a, Vector3 b) =>
        new Vector3(a.X * b.X, a.Y * b.Y, a.Z * b.Z);
    public static Vector3 operator *(Vector3 a, float scale) =>
        new Vector3(a.X * scale, a.Y * scale, a.Z * scale);

    public override string ToString() =>
        FormattableString.Invariant($"{X:F3} {Y:F3} {Z:F3}");
}
