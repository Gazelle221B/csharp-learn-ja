Vector3 none = new Vector3(0, 0, 0), white = new Vector3(1, 1, 1);
Material green = new Material(new Vector3(0.25f, 0.75f, 0.5f), 0, 1);
Material gray = new Material(white * 0.5f, 0, 1);

Console.WriteLine("[Metaの反射色]");
ShowMeta("つやつやの緑", green, 1);
ShowMeta("粗い緑", green with { Smoothness = 0 }, 1);
ShowMeta("粗い金属", new Material(green.Color, 1, 0.6f), 1);
ShowMeta("金属らしさ0.6", new Material(green.Color, 0.6f, 0), 1);
ShowMeta("上限0.5", green, 0.5f);

// 太陽は、床へ 0.8、壁へ 1 の明るさで直接届く
foreach (LightMode mode in Enum.GetValues<LightMode>())
{
    Light sun = new Light(mode, white * 0.8f, white);
    Room room = new Room(green, gray, sun);
    Console.WriteLine($"[太陽 {mode}]");
    room.Bake();
    Show("焼いた後", room);
    sun.Enabled = false;
    Show("太陽を消す", room);
    room.Bake();
    Show("焼き直す", room);
}

Console.WriteLine("[粗い壁 Mixed]");
Light roughSun = new Light(LightMode.Mixed, white * 0.8f, white);
Room rough = new Room(green with { Smoothness = 0 }, gray, roughSun);
rough.Bake();
roughSun.Enabled = false;
Show("太陽を消す", rough);

Console.WriteLine("[光る壁]");
Room sign = new Room(green, gray,
    new Light(LightMode.Mixed, none, none));
sign.Wall = green with { Emission = new Vector3(2, 0.5f, 0) };
sign.Bake();
Show("赤く光る", sign);
sign.Wall = green with { Emission = new Vector3(0, 0.5f, 3) };
Show("青へ変える", sign);
sign.Bake();
Show("焼き直す", sign);
sign.Wall = sign.Wall with { BakeEmission = false };
sign.Bake();
Show("発光を焼かない", sign);

static void ShowMeta(string name, Material material, float maxOutput) =>
    Console.WriteLine($"{name}\n {material.GetMetaColor(maxOutput)}");

static void Show(string name, Room room)
{
    Console.WriteLine(name);
    Console.WriteLine($" 床 {room.RenderFloor()}");
    Console.WriteLine($" 壁 {room.RenderWall()}");
}

enum LightMode { Realtime, Mixed, Baked }

// ToFloor と ToWall は、床と壁へ直接届く光。面の向きは計算済み
class Light(LightMode mode, Vector3 toFloor, Vector3 toWall)
{
    public LightMode Mode { get; } = mode;
    public Vector3 ToFloor { get; } = toFloor;
    public Vector3 ToWall { get; } = toWall;
    public bool Enabled { get; set; } = true;
}

record Material(Vector3 Color, float Metallic, float Smoothness)
{
    public Vector3 Emission { get; init; }
    public bool BakeEmission { get; init; } = true;

    public Vector3 GetDiffuse() => Color * (0.96f * (1 - Metallic));

    // 焼く計算へ渡す反射色
    public Vector3 GetMetaColor(float maxOutput)
    {
        Vector3 white = new Vector3(0.04f, 0.04f, 0.04f);
        Vector3 specular = white + (Color + white * -1) * Metallic;
        float roughness = (1 - Smoothness) * (1 - Smoothness);
        Vector3 result = GetDiffuse() + specular * (roughness * 0.5f);
        return new Vector3(MathF.Min(result.X, maxOutput),
            MathF.Min(result.Y, maxOutput), MathF.Min(result.Z, maxOutput));
    }
}

class Room(Material wall, Material floor, Light sun)
{
    const float Share = 0.5f; // 壁から出た光のうち、床へ届く割合
    public Material Wall { get; set; } = wall;
    Vector3 bakedFloor, bakedWall; // 保存した光

    public void Bake()
    {
        bakedFloor = new Vector3(0, 0, 0);
        bakedWall = new Vector3(0, 0, 0);
        if (sun.Enabled && sun.Mode != LightMode.Realtime)
            bakedFloor += sun.ToWall * Wall.GetMetaColor(1) * Share;
        if (sun.Enabled && sun.Mode == LightMode.Baked)
        {
            bakedFloor += sun.ToFloor;
            bakedWall += sun.ToWall;
        }
        if (Wall.BakeEmission) bakedFloor += Wall.Emission * Share;
    }

    public Vector3 RenderFloor()
    {
        Vector3 light = bakedFloor;
        if (sun.Enabled && sun.Mode != LightMode.Baked) light += sun.ToFloor;
        return light * floor.GetDiffuse();
    }

    public Vector3 RenderWall()
    {
        Vector3 light = bakedWall;
        if (sun.Enabled && sun.Mode != LightMode.Baked) light += sun.ToWall;
        return light * Wall.GetDiffuse() + Wall.Emission;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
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
