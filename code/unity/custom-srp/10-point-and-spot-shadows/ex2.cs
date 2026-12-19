const LightType Lamp = LightType.Point, Torch = LightType.Spot;

ShowLights("本文の順", new Light(Lamp, 0.8f), new Light(Torch, 1),
    new Light(Lamp, 0.5f, 1), new Light(Lamp, 0.6f, 2),
    new Light(Torch, 0.9f, 3));
ShowLights("課題1", new Light(Lamp, 1), new Light(Lamp, 1),
    new Light(Torch, 1), new Light(Torch, 1), new Light(Torch, 1),
    new Light(Torch, 0.7f), new Light(Torch, 0.4f));
ShowLights("影のない光", new Light(Torch, 0, 1), new Light(Torch, 0.01f),
    new Light(Lamp, 0.3f, 0, false), new Light(Torch, 1));

Console.WriteLine("[読む区画]");
ShadowData spot = new ShadowData(1, 6, false, -1);
ShadowData point = new ShadowData(1, 7, true, -1);
Print($"スポット {OtherShadows.GetTile(spot, 3)}");
Print($"点光源の右 {OtherShadows.GetTile(point, 0)}");
Print($"点光源の下 {OtherShadows.GetTile(point, 3)}");

Console.WriteLine("[区画6 1024画素]");
ShowClamp("中", 0.6f, 0.3f, 6, 4, 1024);
ShowClamp("左下へ出る", 0.49f, 0.24f, 6, 4, 1024);
ShowClamp("右上へ出る", 0.76f, 0.51f, 6, 4, 1024);
Console.WriteLine("[区画1 256画素]");
ShowClamp("左下へ出る", 0.49f, -0.1f, 1, 2, 256);
ShowClamp("右上へ出る", 1.2f, 0.51f, 1, 2, 256);

Console.WriteLine("[比べる位置]");
Vector3 up = new Vector3(0, 1, 0);
ShowShift("近い床", new Vector3(0, 1.5f, 0), new Vector3(2, 0, 0), up,
    up, 0.02f);
ShowShift("遠い床", new Vector3(0, 3, 0), new Vector3(2, 0, 0), up,
    up, 0.02f);
ShowShift("右の壁", new Vector3(1, 2, 3), new Vector3(5, 1, 2),
    new Vector3(-0.6f, 0, 0.8f), new Vector3(-1, 0, 0), 0.02f);
ShowShift("斜めの光", new Vector3(3, -1, 3.5f), new Vector3(1, -2, 0.5f),
    new Vector3(0.6f, 0.64f, 0.48f), new Vector3(0.48f, 0.64f, 0.6f),
    0.05f);

static void ShowLights(string title, params Light[] lights)
{
    Console.WriteLine($"[{title}]");
    foreach (ShadowData data in OtherShadows.Reserve(lights))
    {
        string type = data.IsPoint ? "六方向" : "一方向";
        Print($"{type} {data.Strength:F2} 区{data.Tile} 番{data.Channel}");
    }
}

static void ShowClamp(string name, float x, float y, int tile, int split,
    int atlasSize)
{
    Vector2 read = OtherShadows.ClampToTile(new Vector2(x, y), tile, split,
        atlasSize);
    Print($"{name} {read.X:F4} {read.Y:F4}");
}

static void ShowShift(string name, Vector3 light, Vector3 surface,
    Vector3 normal, Vector3 toLight, float bias)
{
    Vector3 p = OtherShadows.Shift(surface, normal, light, toLight, bias);
    Console.WriteLine(name);
    Print($" {p.X:F3} {p.Y:F3} {p.Z:F3}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

enum LightType { Spot, Point }

// Channel は、保存した影を読む成分の番号。保存した影がなければ −1。
// HasCasters は、影を落とす物がその光の範囲にあるか
record Light(LightType Type, float Strength, int Channel = -1,
    bool HasCasters = true);

// シェーダーへ渡す値。区画を取れなければ、Strength を負にする
record struct ShadowData(float Strength, int Tile, bool IsPoint,
    int Channel);

static class OtherShadows
{
    const int MaxTiles = 16, PointFaceCount = 6;

    public static List<ShadowData> Reserve(Light[] lights)
    {
        List<ShadowData> result = new List<ShadowData>();
        int tileCount = 0;
        foreach (Light light in lights)
        {
            if (light.Strength <= 0)
            {
                result.Add(new ShadowData(0, 0, false, -1));
                continue;
            }
            bool isPoint = light.Type == LightType.Point;
            int faces = isPoint ? PointFaceCount : 1;
            if (tileCount + faces > MaxTiles || !light.HasCasters)
            {
                result.Add(new ShadowData(-light.Strength, 0, false,
                    light.Channel));
                continue;
            }
            result.Add(new ShadowData(light.Strength, tileCount, isPoint,
                light.Channel));
            tileCount += faces;
        }
        return result;
    }

    // face は、点光源の面の番号（0〜5）。スポットライトでは使わない
    public static int GetTile(ShadowData data, int face)
    {
        return data.IsPoint ? data.Tile + face : data.Tile;
    }

    public static Vector2 ClampToTile(Vector2 uv, int tile, int split,
        int atlasSize)
    {
        float size = 1f / split;
        float border = 0.5f / atlasSize;
        float left = tile % split * size;
        float bottom = tile / split * size;
        return new Vector2(
            Math.Clamp(uv.X, left + border, left + size - border),
            Math.Clamp(uv.Y, bottom + border, bottom + size - border));
    }

    // toLight は、光が向く先（点光源では面の向き）と逆の、長さ 1 の矢印
    public static Vector3 Shift(Vector3 surface, Vector3 normal,
        Vector3 light, Vector3 toLight, float bias)
    {
        float distance = Vector3.Dot(light - surface, toLight);
        return surface + normal * (distance * bias);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector2(float X, float Y);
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
}
