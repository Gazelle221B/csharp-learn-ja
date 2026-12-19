const ScaleMode Inherit = ScaleMode.Inherit, Multiply = ScaleMode.Multiply;
const ScaleMode Override = ScaleMode.Override;
const CameraType Game = CameraType.Game;

Size screen = new Size(800, 400);
Console.WriteLine("[全体0.75 カメラ0.5]");
foreach (ScaleMode mode in new[] { Inherit, Multiply, Override })
    Show($"{mode}", new CameraSettings(Game, mode, 0.5f), 0.75f, screen);

Console.WriteLine("[カメラの種類]");
foreach (CameraType type in Enum.GetValues<CameraType>())
    Show($"{type}", new CameraSettings(type, Override, 0.5f), 0.75f, screen);
Show("反射用 Inherit", new CameraSettings(CameraType.Reflection, Inherit,
    0.5f), 0.75f, screen);

Console.WriteLine("[倍率の範囲]");
Show("2×2", new CameraSettings(Game, Multiply, 2), 2, screen);
Show("0.2×0.25", new CameraSettings(Game, Multiply, 0.25f), 0.2f, screen);
Show("全体2 カメラ0.25", new CameraSettings(Game, Multiply, 0.25f), 2,
    screen);
Show("全体3 カメラ0.5", new CameraSettings(Game, Multiply, 0.5f), 3,
    screen);
Show("全体3", new CameraSettings(Game, Inherit, 1), 3, screen);
Show("カメラ0.05", new CameraSettings(Game, Override, 0.05f), 1, screen);

Console.WriteLine("[画像の大きさ]");
foreach (float scale in new[] { 0.96875f, 0.99f, 1, 1.01f, 1.0625f, 4, 0 })
    ShowSize(FormattableString.Invariant($"倍率{scale}"), screen, scale);
ShowSize("801×603 倍率0.75", new Size(801, 603), 0.75f);
ShowSize("16×5 倍率0.1", new Size(16, 5), 0.1f);
ShowSize("5×16 倍率0.1", new Size(5, 16), 0.1f);

Console.WriteLine("[描く画素の割合]");
ShowRatio("課題1", new Size(1200, 800), 0.5f);
ShowRatio("倍率2", screen, 2);
ShowRatio("801×603 倍率0.75", new Size(801, 603), 0.75f);

static void Show(string name, CameraSettings camera, float pipeline,
    Size output)
{
    float scale = camera.GetRenderScale(pipeline);
    Size size = CameraBuffer.GetSize(output, scale);
    Console.WriteLine(name);
    Print($" {scale:F3}倍 {size.Width}×{size.Height}");
}

static void ShowSize(string name, Size output, float scale)
{
    Size size = CameraBuffer.GetSize(output, scale);
    Console.WriteLine(name);
    Print($" {size.Width}×{size.Height}");
}

static void ShowRatio(string name, Size output, float scale)
{
    Size size = CameraBuffer.GetSize(output, scale);
    Print($"{name} {CameraBuffer.GetPixelRatio(size, output):F4}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

enum ScaleMode { Inherit, Multiply, Override }
enum CameraType { Game, SceneView, Preview, Reflection }

record CameraSettings(CameraType Type, ScaleMode Mode, float Scale)
{
    // pipeline は、パイプラインアセットで決めた全体の倍率
    public float GetRenderScale(float pipeline)
    {
        if (Type == CameraType.SceneView || Type == CameraType.Preview)
            return 1;
        float scale = pipeline;
        if (Mode == ScaleMode.Multiply) scale = pipeline * Scale;
        if (Mode == ScaleMode.Override) scale = Scale;
        return Math.Clamp(scale, CameraBuffer.Min, CameraBuffer.Max);
    }
}

static class CameraBuffer
{
    public const float Min = 0.1f, Max = 2; // 倍率の範囲

    // output は、表示先の大きさ
    public static Size GetSize(Size output, float scale)
    {
        scale = Math.Clamp(scale, Min, Max);
        if (scale >= 0.99f && scale <= 1.01f) scale = 1;
        return new Size(Math.Max(1, (int)(output.Width * scale)),
            Math.Max(1, (int)(output.Height * scale)));
    }

    // size の画素数は、output の画素数の何倍か
    public static float GetPixelRatio(Size size, Size output)
    {
        float pixels = size.Width * size.Height;
        return pixels / (output.Width * output.Height);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Size(int Width, int Height);
