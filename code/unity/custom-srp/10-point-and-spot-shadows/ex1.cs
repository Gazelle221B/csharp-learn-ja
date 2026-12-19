Console.WriteLine("[一枚の画像の中]");
Vector4 box = Look(1, -0.6f, 2), floor = Look(2, -1.2f, 4);
ShowRead("手前の箱", box, 0, 0, 1);
ShowRead("奥の床", floor, 0, 0, 1);
ShowRead("左上の箱", Look(-1.8f, 1.2f, 3), 0, 0, 1);
Console.WriteLine("[4列4行のアトラス]");
ShowRead("手前の箱 列2行1", box, 2, 1, 4);
ShowRead("奥の床 列2行1", floor, 2, 1, 4);
ShowRead("左上の箱 列0行3", Look(-1.8f, 1.2f, 3), 0, 3, 4);
Console.WriteLine("[光の前と後ろ]");
ShowRead("すぐ前", Look(0.1f, 0.2f, 0.5f), 0, 0, 1);
ShowRead("真横", Look(1, -0.6f, 0), 0, 0, 1);
ShowRead("後ろ", Look(1, -0.6f, -2), 0, 0, 1);

Console.WriteLine("[点光源の面]");
Vector3 light = new Vector3(1, 2, 3);
ShowFace("右の箱", light, new Vector3(5, 1, 5));
ShowFace("左の壁", light, new Vector3(-3, 4, 1));
ShowFace("天井", light, new Vector3(3, 5, 1));
ShowFace("床", light, new Vector3(2, 0, 4));
ShowFace("前の箱", light, new Vector3(0, 4, 6));
ShowFace("後ろの箱", light, new Vector3(3, 1, 0));
Console.WriteLine("[境目]");
ShowFace("XとYが同じ", light, new Vector3(3, 4, 4));
ShowFace("XとZが同じ", light, new Vector3(-1, 3, 1));
ShowFace("YとZが同じ", light, new Vector3(2, 0, 5));

// 縦横90度の見方。光の右、上、前へ進んだ点に、行列を掛けた座標を返す
static Vector4 Look(float right, float up, float forward) =>
    new Vector4(right, up, 1.25f * forward - 1.125f, forward);

static void ShowRead(string name, Vector4 clip, int column, int row,
    int split)
{
    Vector4 atlas = LocalShadow.ToAtlas(clip, column, row, split);
    Vector3? read = LocalShadow.Divide(atlas);
    Console.WriteLine(name);
    if (read is Vector3 p)
        Print($" {p.X:F4} {p.Y:F4} 深さ{p.Z:F2}");
    else
        Console.WriteLine(" 読まない");
}

static void ShowFace(string name, Vector3 light, Vector3 surface)
{
    string[] faces = ["右", "左", "上", "下", "前", "後ろ"];
    int face = LocalShadow.GetFace(light, surface);
    Print($"{name} {face} {faces[face]}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

static class LocalShadow
{
    // clip の X、Y、Z は、W で割ると −1〜1 になる。W は割らずに残す
    public static Vector4 ToAtlas(Vector4 clip, int column, int row,
        int split)
    {
        float x = (clip.X + clip.W) * 0.5f + column * clip.W;
        float y = (clip.Y + clip.W) * 0.5f + row * clip.W;
        float z = (clip.Z + clip.W) * 0.5f;
        return new Vector4(x / split, y / split, z, clip.W);
    }

    // 画像を読む位置と、比べる深さ。光の前になければ null
    public static Vector3? Divide(Vector4 atlas)
    {
        if (atlas.W <= 0) return null;
        return new Vector3(atlas.X / atlas.W, atlas.Y / atlas.W,
            atlas.Z / atlas.W);
    }

    // 0 から順に、右、左、上、下、前、後ろ
    public static int GetFace(Vector3 light, Vector3 surface)
    {
        Vector3 ray = surface - light;
        float x = MathF.Abs(ray.X);
        float y = MathF.Abs(ray.Y);
        float z = MathF.Abs(ray.Z);
        if (z >= x && z >= y) return ray.Z < 0 ? 5 : 4;
        if (y >= x) return ray.Y < 0 ? 3 : 2;
        return ray.X < 0 ? 1 : 0;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector4(float X, float Y, float Z, float W);
record struct Vector3(float X, float Y, float Z)
{
    public static Vector3 operator -(Vector3 a, Vector3 b) =>
        new Vector3(a.X - b.X, a.Y - b.Y, a.Z - b.Z);
}
