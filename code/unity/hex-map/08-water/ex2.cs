ShowDestination(2, 0, 2);
ShowDestination(2, 0, 1);
ShowDestination(1, 0, 2);
ShowDestination(1, 2, 2);
ShowDestination(1, 2, 3);
ShowDestination(1, 3, 2);
Print($"地図の外 {new HexCell().IsValidRiverDestination(null)}");

// A から B の湖を通り、C へ流れる川
HexCell a = new HexCell { Name = "A", Elevation = 3 };
HexCell b = new HexCell { Name = "B", Elevation = 1, WaterLevel = 2 };
HexCell c = new HexCell { Name = "C", Elevation = 2 };
a.ConnectTo(b);
b.ConnectTo(c);
Change("最初", a);
Change("Bから調べる", b);
c.WaterLevel = 1;
Change("Cの水位を1", c);
b.WaterLevel = 1;
Change("Bの水位を1", b);
b.Elevation = 4;
Change("Bの標高を4", b);

ShowWaterfall(10.5f, 1.5f, 4.5f);
ShowWaterfall(4.5f, -1.5f, 1.5f);

foreach (bool incoming in new[] { true, false })
{
    Console.WriteLine(incoming ? "[湖へ入る]" : "[湖から出る]");
    foreach (var (u, v) in new[]
        { (1.5f, 1f), (0.7f, 1.15f), (1f, 0.8f), (0.5f, 1.1f) })
    {
        RiverUV uv = new RiverUV(u, v, incoming);
        Print($"{Clean(uv.U):F2} {Clean(uv.V):F2}");
    }
}

static void ShowDestination(int elevation, int waterLevel, int other)
{
    HexCell cell = new HexCell
        { Elevation = elevation, WaterLevel = waterLevel };
    HexCell neighbor = new HexCell { Elevation = other };
    bool valid = cell.IsValidRiverDestination(neighbor);
    Print($"{elevation} 水位{waterLevel} から {other} {valid}");
}

void Change(string name, HexCell cell)
{
    cell.ValidateRivers();
    Console.WriteLine($"[{name}]");
    foreach (HexCell each in new[] { a, b, c })
    {
        string from = each.Incoming == null ? "-" : each.Incoming.Name;
        string to = each.Outgoing == null ? "-" : each.Outgoing.Name;
        Console.WriteLine($"{each.Name} 入 {from} 出 {to}");
    }
}

static void ShowWaterfall(float y1, float y2, float waterY)
{
    Waterfall w = new Waterfall
    {
        V1 = new Vector3(6f, y1, 2f),
        V2 = new Vector3(6f, y1, -2f),
        V3 = new Vector3(12f, y2, 2f),
        V4 = new Vector3(12f, y2, -2f)
    };
    w.Cut(y1, y2, waterY);
    Print($"[滝 {y1:F1} {y2:F1} 湖面 {waterY:F1}]");
    foreach (Vector3 p in new[] { w.V1, w.V2, w.V3, w.V4 })
        Print($"{p.x:F2} {p.y:F2} {p.z:F2}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

// 0 に負の符号が付いても、同じ 0 として表示する
static float Clean(float value) =>
    MathF.Abs(value) < 0.00001f ? 0f : value;

class HexCell
{
    public string Name;
    public int Elevation, WaterLevel;
    // 川でつながる相手。つながっていなければ null
    public HexCell Incoming, Outgoing;

    public bool IsValidRiverDestination(HexCell neighbor)
    {
        return neighbor != null
            && (Elevation >= neighbor.Elevation
                || WaterLevel == neighbor.Elevation);
    }

    public void ConnectTo(HexCell neighbor)
    {
        Outgoing = neighbor;
        neighbor.Incoming = this;
    }

    public void ValidateRivers()
    {
        if (Outgoing != null && !IsValidRiverDestination(Outgoing))
        {
            Outgoing.Incoming = null;
            Outgoing = null;
        }
        if (Incoming != null && !Incoming.IsValidRiverDestination(this))
        {
            Incoming.Outgoing = null;
            Incoming = null;
        }
    }
}

struct Waterfall
{
    // V1 と V2 が上の端、V3 と V4 が下の端
    public Vector3 V1, V2, V3, V4;

    public void Cut(float y1, float y2, float waterY)
    {
        V1 = Perturb(V1);
        V2 = Perturb(V2);
        V3 = Perturb(V3);
        V4 = Perturb(V4);
        float t = (waterY - y2) / (y1 - y2);
        V3 = Vector3.Lerp(V3, V1, t);
        V4 = Vector3.Lerp(V4, V2, t);
    }

    // 計算用のゆらぎ。位置によって、ずらす量が変わる
    static Vector3 Perturb(Vector3 p) => new Vector3(
        p.x + (p.x > 11f ? 1.5f : 0f), p.y, p.z + (p.z < 0f ? -0.9f : 0f));
}

// 河口で川の模様を読む場所
struct RiverUV
{
    public float U, V;

    // 受け取る u と v は、湖へ入る川の値
    public RiverUV(float u, float v, bool incoming)
    {
        U = u;
        V = v;
        if (!incoming)
        {
            U = 1f - u;
            V = 0.8f - v;
        }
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

    public static Vector3 Lerp(Vector3 a, Vector3 b, float t) =>
        new Vector3(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t,
            a.z + (b.z - a.z) * t);
}
