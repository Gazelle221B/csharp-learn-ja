HexCell a = new HexCell("A", 0, 0, 0), b = new HexCell("B", 1, 0, 0);
HexCell c = new HexCell("C", 1.5f, 3, 15), d = new HexCell("D", 2.5f, 3, 15);

Start("少しずつ", a, 0, 90, a, b, c);
Advance(0.25f, 0.25f, 0.125f, 0.1875f, 0.0625f);
Advance(0.25f, 0.0625f, 0.0625f, 1);
Start("北をまたぐ", b, 330, 30, b, c, d);
Advance(0.125f, 0.125f, 0.25f, 4);
Start("北を左へまたぐ", d, 30, 270, d, c);
Advance(0.125f, 0.25f, 4);
Start("左へ引き返す", d, 90, 270, d, c);
Advance(0.5f, 0.75f);
Start("もう向いている", a, 90, 90, a, b);
Advance(0, 0.375f, 0.125f);
Start("二周した向きから", a, 720, 90, a, b);
Advance(0.25f, 0.25f);

HexUnit unit;
HexCell[] path;

void Start(string name, HexCell from, float orientation, float turnTo,
    params HexCell[] cells)
{
    Console.WriteLine($"[{name}]");
    foreach (HexCell cell in new[] { a, b, c, d }) cell.Unit = null;
    unit = new HexUnit(from, orientation);
    path = cells;
    unit.Travel(path, turnTo);
    // 画面の側は、道筋の下見を消して使い回す
    Array.Fill(path, from);
    string line = "";
    foreach (HexCell cell in new[] { a, b, c, d })
        line += $"{cell.Name}:{(cell.Unit == null ? "空" : "駒")} ";
    Console.WriteLine(line.TrimEnd());
    Print($"向き直り {unit.RotationDuration:F3}秒");
}

void Advance(params float[] steps)
{
    foreach (float seconds in steps)
    {
        unit.AdvanceTravel(seconds);
        Print($"+{seconds}秒 {unit.State}");
        Print($"{unit.X:F1},{unit.Z:F1} 向き{unit.Orientation:F1}");
    }
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

class HexCell
{
    public readonly string Name;
    public readonly float X, Y, Z;
    public HexUnit Unit;

    public HexCell(string name, float columns, float y, float z)
    {
        Name = name;
        X = columns * 17.320508f;
        Y = y;
        Z = z;
    }
}

class HexUnit
{
    const float TravelSpeed = 4, RotationSpeed = 180;
    List<HexCell> pathToTravel;
    HexCell location;
    float fromAngle, turnAngle, elapsed;
    public float X, Z, Orientation, RotationDuration;
    public string State = "待つ";

    public HexUnit(HexCell cell, float orientation)
    {
        location = cell;
        cell.Unit = this;
        Orientation = orientation;
        X = cell.X;
        Z = cell.Z;
    }

    // turnTo は、二つ目のセルがある向き
    public void Travel(IReadOnlyList<HexCell> path, float turnTo)
    {
        pathToTravel = new List<HexCell>(path);
        location.Unit = null;
        location = pathToTravel[^1];
        location.Unit = this;
        fromAngle = Orientation;
        turnAngle = ((turnTo - fromAngle) % 360 + 540) % 360 - 180;
        RotationDuration = MathF.Abs(turnAngle) / RotationSpeed;
        elapsed = 0;
    }

    public void AdvanceTravel(float seconds)
    {
        if (pathToTravel == null) return;
        elapsed += seconds;
        if (elapsed < RotationDuration)
        {
            float angle = fromAngle + turnAngle * elapsed / RotationDuration;
            Orientation = (angle % 360 + 360) % 360;
            State = "向き直り";
            return;
        }
        float progress = (elapsed - RotationDuration) * TravelSpeed;
        int segment = (int)progress;
        float t = progress - segment;
        bool arrived = progress >= pathToTravel.Count;
        if (arrived)
        {
            segment = pathToTravel.Count - 1;
            t = 1;
        }
        State = FormattableString.Invariant($"区間{segment} t{t:F2}");
        ApplyTravelPose(segment, t);
        if (segment == pathToTravel.Count - 1 && t == 1)
        {
            State = "到着";
            pathToTravel = null;
        }
    }

    // 上から見た位置と向きを、曲線から求める
    void ApplyTravelPose(int segment, float t)
    {
        HexCell cell = pathToTravel[segment];
        var b = (x: cell.X, z: cell.Z);
        var a = b;
        var c = b;
        if (segment > 0)
        {
            HexCell previous = pathToTravel[segment - 1];
            a = ((previous.X + b.x) / 2, (previous.Z + b.z) / 2);
        }
        if (segment < pathToTravel.Count - 1)
        {
            HexCell next = pathToTravel[segment + 1];
            c = ((b.x + next.X) / 2, (b.z + next.Z) / 2);
        }
        float r = 1 - t;
        X = a.x * r * r + b.x * 2 * r * t + c.x * t * t;
        Z = a.z * r * r + b.z * 2 * r * t + c.z * t * t;
        // 接線。曲線の上で、今進んでいる向き
        float directionX = 2 * (r * (b.x - a.x) + t * (c.x - b.x));
        float directionZ = 2 * (r * (b.z - a.z) + t * (c.z - b.z));
        if (directionX * directionX + directionZ * directionZ < 0.000001f)
        {
            directionX = c.x - a.x;
            directionZ = c.z - a.z;
        }
        float angle = MathF.Atan2(directionX, directionZ) * 180 / MathF.PI;
        Orientation = (angle + 360) % 360;
    }
}
