Vector3 eye = new Vector3(1, 2, -3);
Camera front = new Camera(eye, new Vector3(0, 0, 1), 0.3f, false);
Camera right = new Camera(eye, new Vector3(0.6f, 0, 0.8f), 0.3f, false);
Camera up = new Camera(eye, new Vector3(0, 0.8f, 0.6f), 0.3f, false);
Vector3 board = new Vector3(4, 4, 3);
Vector3 close = new Vector3(1.3f, 2, -2.8f);
Vector3 closer = new Vector3(1, 2, -2.9f);

Console.WriteLine("[測り方]");
ShowBoth("正面", front, board);
ShowBoth("右へ", right, board);
ShowBoth("上へ", up, board);
ShowBoth("近い点", front, close);
ShowBoth("すぐ前の点", front, closer);

Thing[] things =
{
    new Thing("板 深", board, false, false),
    new Thing("板 距", board, true, false),
    new Thing("ガラス 深", board, false, true),
    new Thing("ガラス 距", board, true, true)
};
Console.WriteLine("[透視]");
foreach (Thing thing in things) ShowPaths(front, thing);
Console.WriteLine("[正射影]");
foreach (Thing thing in things)
    ShowPaths(front with { Orthographic = true }, thing);

static void ShowBoth(string name, Camera camera, Vector3 position)
{
    float depth = camera.GetCoordinate(position, false);
    float distance = camera.GetCoordinate(position, true);
    Print($"{name} 深{depth:F2} 距{distance:F2}");
}

static void ShowPaths(Camera camera, Thing thing)
{
    foreach (bool deferred in new[] { false, true })
    {
        string title = $"{(deferred ? "D" : "F")} {thing.Name}";
        if (camera.GetFogZ(thing, deferred) is float z)
            Print($"{title} {z:F1} {GetFog(z):F3}");
        else
            Console.WriteLine($"{title} 霧なし");
    }
}

// Exponential Squared（濃さ 0.12）の、霧の色の割合
static float GetFog(float z) => 1 - MathF.Exp(-(0.12f * z) * (0.12f * z));

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

record Thing(string Name, Vector3 Position, bool FogByDistance,
    bool Transparent);

// Forward は、カメラの向きに沿った長さ 1 の矢印
record Camera(Vector3 Position, Vector3 Forward, float Near,
    bool Orthographic)
{
    public float GetCoordinate(Vector3 position, bool byDistance)
    {
        Vector3 offset = position - Position;
        float depth = byDistance
            ? offset.Length()
            : Vector3.Dot(offset, Forward);
        return MathF.Max(depth - Near, 0);
    }

    // 霧の式に入れる遠さ。null なら霧が掛からない
    public float? GetFogZ(Thing thing, bool deferred)
    {
        if (deferred && !thing.Transparent)
        {
            if (Orthographic) return null;
            return GetCoordinate(thing.Position, false);
        }
        return GetCoordinate(thing.Position, thing.FogByDistance);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public static Vector3 operator -(Vector3 a, Vector3 b) =>
        new Vector3(a.X - b.X, a.Y - b.Y, a.Z - b.Z);

    public static float Dot(Vector3 a, Vector3 b) =>
        a.X * b.X + a.Y * b.Y + a.Z * b.Z;

    public float Length() => MathF.Sqrt(Dot(this, this));
}
