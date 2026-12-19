Vector3 navy = new Vector3(0.1f, 0.2f, 0.4f);
Vector3 gray = new Vector3(0.3f, 0.3f, 0.3f);
Item blue = new Item(2000, 5, new Vector3(0.1f, 0.3f, 0.9f));
Item red = new Item(2000, 8, new Vector3(0.8f, 0.2f, 0.1f));
Item yellow = new Item(3000, 3, new Vector3(0.9f, 0.8f, 0.1f), 0.5f);
Item green = new Item(3000, 4, new Vector3(0.2f, 0.8f, 0.3f), 0.25f);

Console.WriteLine("[空と透ける物]");
Show(new Camera(0, ClearFlags.Skybox, navy, [yellow, green]));
Console.WriteLine("[不透明が先]");
Show(new Camera(0, ClearFlags.Skybox, navy, [yellow, red, green, blue]));
Console.WriteLine("[奥の透ける物]");
Show(new Camera(0, ClearFlags.SolidColor, navy,
    [blue, green with { Depth = 6 }]));
Console.WriteLine("[同じ深さ]");
Show(new Camera(0, ClearFlags.SolidColor, navy,
    [blue, yellow with { Depth = 5 }]));
Show(new Camera(0, ClearFlags.SolidColor, navy,
    [blue, red with { Depth = 5 }]));
Console.WriteLine("[キューが先]");
Show(new Camera(0, ClearFlags.SolidColor, navy,
    [yellow, green with { Queue = 3100 }]));
Show(new Camera(0, ClearFlags.SolidColor, navy,
    [blue with { Queue = 2450 }, red]));
Console.WriteLine("[2500と2501]");
Show(new Camera(0, ClearFlags.SolidColor, navy,
    [green with { Queue = 2501 }, red with { Queue = 2500 }]));

Console.WriteLine("[二台目のClear Flags]");
Camera first = new Camera(-1, ClearFlags.Skybox, navy, [blue]);
foreach (ClearFlags flags in Enum.GetValues<ClearFlags>())
{
    Console.WriteLine(flags);
    // 二台目を先に渡しても、Depth の小さい一台目から描く
    Show(new Camera(1, flags, gray, [red]), first);
    Show(new Camera(1, flags, gray, []), first);
}
Console.WriteLine("[Depthの小さい順に渡す]");
Show(first, new Camera(1, ClearFlags.SolidColor, gray, [red]));

static void Show(params Camera[] cameras)
{
    CustomRenderPipeline pipeline = new CustomRenderPipeline();
    pipeline.Render(cameras);
    Console.WriteLine($"{pipeline.Color} 塗{pipeline.OpaqueWrites}");
}

enum ClearFlags { Skybox, SolidColor, Depth, Nothing }

// Queue は描画キュー、Depth はカメラからの近さ（小さいほど手前）
record Item(int Queue, float Depth, Vector3 Color, float Alpha = 1);
// こちらの Depth は、カメラを描く順番
record Camera(float Depth, ClearFlags ClearFlags, Vector3 Background,
    Item[] Items);

class CustomRenderPipeline
{
    const float Farthest = float.PositiveInfinity;
    readonly Vector3 skybox = new Vector3(0.4f, 0.6f, 0.8f);
    float depth = Farthest; // 記録した近さ。何もなければ Farthest
    public Vector3 Color { get; private set; } // この画素の色
    public int OpaqueWrites { get; private set; } // 不透明な物で塗った回数

    public void Render(Camera[] cameras)
    {
        foreach (Camera camera in cameras.OrderBy(c => c.Depth))
            RenderCamera(camera);
    }

    void RenderCamera(Camera camera)
    {
        Clear(camera);
        DrawOpaque(camera.Items);
        if (camera.ClearFlags == ClearFlags.Skybox) DrawSkybox();
        DrawTransparent(camera.Items);
    }

    void Clear(Camera camera)
    {
        if (camera.ClearFlags is ClearFlags.Skybox or ClearFlags.SolidColor)
            Color = camera.Background;
        if (camera.ClearFlags != ClearFlags.Nothing) depth = Farthest;
    }

    void DrawOpaque(Item[] items)
    {
        foreach (Item item in items.Where(i => i.Queue <= 2500)
            .OrderBy(i => i.Queue).ThenBy(i => i.Depth))
        {
            if (item.Depth > depth) continue;
            Color = item.Color;
            depth = item.Depth;
            OpaqueWrites++;
        }
    }

    void DrawSkybox()
    {
        if (depth == Farthest) Color = skybox;
    }

    void DrawTransparent(Item[] items)
    {
        foreach (Item item in items.Where(i => i.Queue > 2500)
            .OrderBy(i => i.Queue).ThenByDescending(i => i.Depth))
        {
            if (item.Depth > depth) continue;
            Color = item.Color * item.Alpha + Color * (1 - item.Alpha);
        }
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.X + b.X, a.Y + b.Y, a.Z + b.Z);
    public static Vector3 operator *(Vector3 a, float scale) =>
        new Vector3(a.X * scale, a.Y * scale, a.Z * scale);

    public override string ToString() =>
        FormattableString.Invariant($"{X:F4},{Y:F4},{Z:F4}");
}
