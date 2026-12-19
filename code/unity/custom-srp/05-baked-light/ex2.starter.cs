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
        // TODO: 拡散の色 ＋ 光沢の色 × 粗さ × 0.5 を、上限までに収める
        return Color;
    }
}

class Room(Material wall, Material floor, Light sun)
{
    const float Share = 0.5f; // 壁から出た光のうち、床へ届く割合
    public Material Wall { get; set; } = wall;
    Vector3 bakedFloor, bakedWall; // 保存した光

    public void Bake()
    {
        // TODO: 前の結果を捨て、Mode に合わせて床と壁に届く光を保存する
    }

    public Vector3 RenderFloor()
    {
        // TODO: 保存した光と、再生中の直接光に、床の拡散の色を掛ける
        return floor.GetDiffuse();
    }

    public Vector3 RenderWall()
    {
        // TODO: 床と同じように求めてから、壁自身の発光を足す
        return Wall.GetDiffuse();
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
