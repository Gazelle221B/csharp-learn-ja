Vertex top = new Vertex(new Vector3(0, 0.5f, 0), new Vector3(0, 0.6f, 0),
    new Vector2(0.5f, 0.5f));
Console.WriteLine("[球]");
foreach (float height in new[] { 1, 0.5f, 0 })
{
    Surface sphere = new Surface(new float[,] { { height } }, 0.4f,
        new Vector2(1, 1), new Vector2(0, 0));
    Show(FormattableString.Invariant($"高さ{height:F1}"),
        sphere.Displace(top));
}

float[,] bumps =
{
    { 0.1f, 0.8f, 0.3f }, { 0.6f, 1, 0.2f }, { 0.9f, 0, 0.7f }
};
Surface board = new Surface(bumps, 1, new Vector2(2, 3),
    new Vector2(0.1f, 0.3f));
Vertex left = new Vertex(new Vector3(-2, 0, 1), new Vector3(0, 1, 0),
    new Vector2(0.1f, 0.2f));
Vertex right = new Vertex(new Vector3(2, 0, 1), new Vector3(0, 1, 0),
    new Vector2(0.8f, 0.7f));
Vertex tilted = new Vertex(new Vector3(1, 0, 0), new Vector3(0.9f, 1.2f, 0),
    new Vector2(0.4f, 0.3f));
Vertex sideways = new Vertex(new Vector3(1, 0, 0), new Vector3(0, 0, 2),
    new Vector2(0.4f, 0.3f));
Console.WriteLine("[板]");
Show("左", board.Displace(left));
Show("右", board.Displace(right));
Show("斜め", board.Displace(tilted));
Show("横向き", board.Displace(sideways));
Console.WriteLine($"影 {board.GetShadowPosition(tilted)}");
Show("強さ0", (board with { Strength = 0 }).Displace(tilted));

static void Show(string name, Vertex vertex)
{
    Console.WriteLine(name);
    Console.WriteLine($"  位置 {vertex.Position}");
    Console.WriteLine($"  法線 {vertex.Normal}");
}

record Vertex(Vector3 Position, Vector3 Normal, Vector2 Uv);

record Surface(float[,] Heights, float Strength, Vector2 Tiling,
    Vector2 Offset)
{
    // 高さの画像の、一番近い画素を読む。画像は縦と横にくり返す
    float GetHeight(Vector2 uv)
    {
        int rows = Heights.GetLength(0), columns = Heights.GetLength(1);
        int x = (int)((uv.X - MathF.Floor(uv.X)) * columns);
        int y = (int)((uv.Y - MathF.Floor(uv.Y)) * rows);
        return Heights[y, x];
    }

    Vector2 TransformTex(Vector2 uv)
    {
        return new Vector2(uv.X * Tiling.X + Offset.X,
            uv.Y * Tiling.Y + Offset.Y);
    }

    public Vertex Displace(Vertex vertex)
    {
        Vector3 normal = vertex.Normal.Normalized();
        float height = GetHeight(TransformTex(vertex.Uv));
        float displacement = (height - 0.5f) * Strength;
        return vertex with
        {
            Position = vertex.Position + normal * displacement,
            Normal = normal
        };
    }

    // 影のパスが書く位置
    public Vector3 GetShadowPosition(Vertex vertex)
    {
        return Displace(vertex).Position;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector2(float X, float Y);

record struct Vector3(float X, float Y, float Z)
{
    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.X + b.X, a.Y + b.Y, a.Z + b.Z);
    public static Vector3 operator *(Vector3 a, float scale) =>
        new Vector3(a.X * scale, a.Y * scale, a.Z * scale);

    public Vector3 Normalized() =>
        this * (1 / MathF.Sqrt(X * X + Y * Y + Z * Z));

    // 0 を足して、負の 0 を 0 にそろえる
    public override string ToString() =>
        FormattableString.Invariant($"{X + 0:F2},{Y + 0:F2},{Z + 0:F2}");
}
