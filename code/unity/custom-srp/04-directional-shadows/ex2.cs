Light sun = new Light("太陽", "Directional", true, 1, true);
Light moon = new Light("月", "Directional", true, 0.001f, true);
Light[] lights =
{
    sun,
    new Light("影なし", "Directional", false, 1, true),
    new Light("電球", "Point", true, 1, true),
    moon,
    new Light("強さ0", "Directional", true, 0, true),
    new Light("五つ目", "Directional", true, 1, true)
};
// 小さい範囲から順に並んだ、カスケードの球
Sphere[] spheres =
{
    new Sphere(new Vector3(0, 0, 3), 4),
    new Sphere(new Vector3(1, 2, 6), 8),
    new Sphere(new Vector3(0, 0, 12), 16),
    new Sphere(new Vector3(0, 0, 24), 30)
};
ShadowAtlas atlas = new ShadowAtlas(spheres);

Console.WriteLine("[一辺の分割数]");
foreach (int tiles in new[] { 0, 1, 2, 4, 5, 8, 16 })
    Console.WriteLine($"{tiles}区画 {ShadowAtlas.GetSplit(tiles)}");

Console.WriteLine("[予約した先頭の区画]");
ShowTiles(atlas, lights);
Console.WriteLine("[3段階]");
ShowTiles(new ShadowAtlas(spheres[..3]),
    [moon with { Name = "物なし", HasCasters = false }, moon, sun, sun]);

Console.WriteLine("[カスケード]");
ShowCascade("球0の中", new Vector3(1, 2, 3));
ShowCascade("球1に近い", new Vector3(0, 1, 5.5f));
ShowCascade("球0の境目", new Vector3(0, 0, 7));
ShowCascade("球1の右寄り", new Vector3(8, 2, 6));
ShowCascade("球1の上寄り", new Vector3(1, 9, 6));
ShowCascade("横へ外れる", new Vector3(10, 2, 6));
ShowCascade("上へ外れる", new Vector3(0, 15, 12));
ShowCascade("奥", new Vector3(0, 0, 53));
ShowCascade("どこにもない", new Vector3(0, 0, 54));

Console.WriteLine("[読む場所]");
Vector2 uv = new Vector2(0.25f, 0.5f);
Vector3 far = new Vector3(0, 0, 20); // カスケード 2
ShowRead("太陽", 0, uv, far);
ShowRead("月", 4, uv, far);
ShowRead("月の右上", 4, new Vector2(1, 1), new Vector3(0, 0, 53));
ShowRead("月の球の外", 4, uv, new Vector3(0, 0, 54));
ShowRead("影なし", -1, uv, far);
Vector2 half = ShadowAtlas.ToAtlas(uv, 1, 2);
Console.WriteLine(FormattableString.Invariant(
    $"2分割の区画1 {half.X:F4},{half.Y:F4}"));

static void ShowTiles(ShadowAtlas atlas, Light[] lights)
{
    // 負の符号が、環境で変わらないように表示する
    IEnumerable<string> tiles = atlas.Reserve(lights)
        .Select(tile => FormattableString.Invariant($"{tile}"));
    Console.WriteLine(string.Join(" ", tiles));
}

void ShowCascade(string name, Vector3 position) =>
    Console.WriteLine($"{name} {atlas.FindCascade(position)}");

void ShowRead(string name, int firstTile, Vector2 uv, Vector3 position)
{
    int tile = atlas.FindTile(firstTile, position);
    Vector2 read = ShadowAtlas.ToAtlas(uv, Math.Max(tile, 0), 4);
    string place = tile < 0 ? "読まない"
        : FormattableString.Invariant($"{read.X:F4},{read.Y:F4}");
    Console.WriteLine(
        FormattableString.Invariant($"{name} {tile} {place}"));
}

// HasCasters は、その光で影を落とす物があるか
record Light(string Name, string Type, bool HasShadows, float ShadowStrength,
    bool HasCasters);
record Sphere(Vector3 Center, float Radius);

record ShadowAtlas(Sphere[] Spheres)
{
    int CascadeCount => Spheres.Length;

    // 一辺を何分割すれば、全部の区画が入るか。最大は 4
    public static int GetSplit(int tileCount)
    {
        return tileCount <= 1 ? 1 : tileCount <= 4 ? 2 : 4;
    }

    // 平行光を四つまで調べ、光ごとの先頭の区画を返す。影がなければ −1
    public List<int> Reserve(Light[] lights)
    {
        List<int> tiles = new List<int>();
        int reserved = 0;
        foreach (Light light in lights)
        {
            if (light.Type != "Directional" || tiles.Count == 4) continue;
            if (light.HasShadows && light.ShadowStrength > 0
                && light.HasCasters)
            {
                tiles.Add(reserved * CascadeCount);
                reserved++;
            }
            else tiles.Add(-1);
        }
        return tiles;
    }

    // 最初に入った球の番号。どの球にも入らなければ CascadeCount
    public int FindCascade(Vector3 position)
    {
        for (int i = 0; i < CascadeCount; i++)
        {
            Vector3 center = Spheres[i].Center;
            float x = position.X - center.X;
            float y = position.Y - center.Y;
            float z = position.Z - center.Z;
            float radius = Spheres[i].Radius;
            if (x * x + y * y + z * z < radius * radius) return i;
        }
        return CascadeCount;
    }

    // 読む区画。影がない光か、球の外なら −1
    public int FindTile(int firstTile, Vector3 position)
    {
        int cascade = FindCascade(position);
        if (firstTile < 0 || cascade == CascadeCount) return -1;
        return firstTile + cascade;
    }

    // 区画の中の位置（0〜1）を、一枚の画像の中の位置へ直す
    public static Vector2 ToAtlas(Vector2 uv, int tile, int split)
    {
        int column = tile % split;
        int row = tile / split;
        return new Vector2((uv.X + column) / split, (uv.Y + row) / split);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector2(float X, float Y);
record struct Vector3(float X, float Y, float Z);
