ShowBridge(new Vector3(0f, 3f, 0f), new Vector3(4f, 3f, 8f));
ShowBridge(new Vector3(3f, 6f, 1f), new Vector3(-3f, 6f, 1f));

HexDirection east = HexDirection.E, west = HexDirection.W;
ShowOwner(east, west, HexDirection.NE, HexDirection.SW);
ShowOwner(east, west, HexDirection.NW, HexDirection.SE);
ShowOwner(west, east, HexDirection.NE, HexDirection.SW);
ShowOwner(east, west, HexDirection.NE, HexDirection.NW);
ShowOwner(east, west, HexDirection.SE, HexDirection.SW);

HexCell a = new HexCell(), b = new HexCell();
a.Neighbor = b;
b.Neighbor = a;
Run("Bを5", () => b.SetSpecialIndex(5));
Run("Aから道", () => a.AddRoad());
Run("Bを0", () => b.SetSpecialIndex(0));
Run("Aから道", () => a.AddRoad());
Run("Aを-2", () => a.SetSpecialIndex(-2));
Run("Aを2", () => a.SetSpecialIndex(2));
Run("Aから道", () => a.AddRoad());
Run("Bを1", () => b.SetSpecialIndex(1));
Run("AからBへ川", () => a.AddRiver());
Run("Aを1", () => a.SetSpecialIndex(1));

static void ShowBridge(Vector3 roadCenter1, Vector3 roadCenter2)
{
    Bridge bridge = new Bridge(roadCenter1, roadCenter2);
    Vector3 p = bridge.Position, f = bridge.Forward;
    Console.WriteLine("[橋]");
    Print($"中心 {p.x:F2} {p.y:F2} {p.z:F2}");
    Print($"前 {f.x:F2} {f.y:F2} {f.z:F2}");
    Print($"長さの倍率 {bridge.ScaleZ:F3}");
}

static void ShowOwner(HexDirection incoming, HexDirection outgoing,
    HexDirection road1, HexDirection road2)
{
    Console.WriteLine($"[川 {incoming}-{outgoing} 道 {road1} {road2}]");
    string owners = "";
    for (HexDirection d = HexDirection.NE; d <= HexDirection.NW; d++)
    {
        if (d == incoming || d == outgoing) continue;
        if (OwnsBridge(d, incoming, road1, road2)) owners += " " + d;
    }
    Console.WriteLine(owners == "" ? "橋なし" : $"担当{owners}");
}

// まっすぐな川で、この方向の扇形が橋を作るなら true
static bool OwnsBridge(HexDirection direction, HexDirection incoming,
    HexDirection road1, HexDirection road2)
{
    bool HasRoad(HexDirection d) => d == road1 || d == road2;
    bool isOwner = incoming == direction.Next();
    bool near = HasRoad(direction) || HasRoad(direction.Previous());
    bool far = HasRoad(direction.Next2()) || HasRoad(direction.Opposite());
    return isOwner && near && far;
}

void Run(string name, Action action)
{
    action();
    Console.WriteLine($"[{name}]");
    Console.WriteLine($"A {a.SpecialName} B {b.SpecialName}");
    Print($"道 A {a.HasRoad} B {b.HasRoad}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

enum HexDirection { NE, E, SE, SW, W, NW }

static class HexDirectionExtensions
{
    public static HexDirection Opposite(this HexDirection direction) =>
        (int)direction < 3 ? direction + 3 : direction - 3;

    public static HexDirection Previous(this HexDirection direction) =>
        direction == HexDirection.NE ? HexDirection.NW : direction - 1;

    public static HexDirection Next(this HexDirection direction) =>
        direction == HexDirection.NW ? HexDirection.NE : direction + 1;

    public static HexDirection Next2(this HexDirection direction) =>
        direction.Next().Next();

    public static HexDirection Previous2(this HexDirection direction) =>
        direction.Previous().Previous();
}

struct Bridge
{
    const float BridgeDesignLength = 7f;

    public Vector3 Position, Forward;
    public float ScaleZ;

    public Bridge(Vector3 roadCenter1, Vector3 roadCenter2)
    {
        roadCenter1 = Perturb(roadCenter1);
        roadCenter2 = Perturb(roadCenter2);
        Position = (roadCenter1 + roadCenter2) * 0.5f;
        Forward = roadCenter2 - roadCenter1;
        ScaleZ = Vector3.Distance(roadCenter1, roadCenter2)
            / BridgeDesignLength;
    }

    // 計算用のゆらぎ。位置によって、ずらす量が変わる
    static Vector3 Perturb(Vector3 p) =>
        new Vector3(p.x > 2.5f ? p.x + 2f : p.x, p.y, p.z);
}

// 一つの辺だけでつながった、二つのセルを調べる
class HexCell
{
    static readonly string[] special = { "城", "段の建物", "大きな植物" };

    public HexCell Neighbor;
    public bool HasRoad, HasRiver;
    int specialIndex;

    public bool IsSpecial => specialIndex > 0;

    public string SpecialName =>
        IsSpecial ? special[specialIndex - 1] : "なし";

    public void SetSpecialIndex(int value)
    {
        value = Math.Clamp(value, 0, 3);
        if (specialIndex == value || HasRiver) return;
        specialIndex = value;
        SetRoad(false);
    }

    public void AddRoad()
    {
        if (!HasRiver && !IsSpecial && !Neighbor.IsSpecial) SetRoad(true);
    }

    public void AddRiver()
    {
        HasRiver = Neighbor.HasRiver = true;
        SetRoad(false);
        specialIndex = 0;
        Neighbor.specialIndex = 0;
    }

    void SetRoad(bool state)
    {
        HasRoad = state;
        Neighbor.HasRoad = state;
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

    public static float Distance(Vector3 a, Vector3 b) => MathF.Sqrt(
        (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)
        + (a.z - b.z) * (a.z - b.z));
}
