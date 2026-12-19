const Bicubic Off = Bicubic.Off, UpOnly = Bicubic.UpOnly;
const Bicubic Both = Bicubic.UpAndDown;

Console.WriteLine("[一画素の幅]");
foreach (Size size in new[] { new Size(800, 400), new Size(400, 200) })
{
    Vector4 texel = Rescaler.GetTexelSize(size);
    Print($"{texel.X:F5} {texel.Y:F5}");
    Print($" {texel.Z:F0} {texel.W:F0}");
}

Console.WriteLine("[周囲の四画素を混ぜる]");
Image half = new Image(new float[,] { { 0, 1 }, { 0, 1 } });
Print($"本文 {half.Read(0.25f, 0.5f):F3}");
// 一つ目の { } が下の行、二つ目が上の行
Image image = new Image(new float[,] { { 0, 1, 4 }, { 2, 3, 8 } });
foreach ((float x, float y) in new[] { (0.75f, 0.25f), (1.25f, 0.5f),
    (1.5f, 0.75f), (2, 1), (-0.25f, 0.5f), (2.25f, 0.25f), (1, -0.25f),
    (2, 1.25f) })
    Print($"{x:F2},{y:F2} {image.Read(x, y):F3}");

Console.WriteLine("[仕上げて表示へ戻す]");
ShowImage("0と10を一つへ", new float[,] { { 0, 10 } }, 1, 1);
ShowImage("0と10を四つへ", new float[,] { { 0, 10 } }, 4, 1);
float[,] scene = { { 0, 1, 4, 0 }, { 3, 10, 0.25f, 9 } };
ShowImage("縦横を半分へ", scene, 2, 1);
ShowImage("同じ大きさ", scene, 4, 2);
ShowImage("高さを二倍", new float[,] { { 0, 4 }, { 1, 9 } }, 2, 4);

Console.WriteLine("[にじみの最初の段]");
Size screen = new Size(800, 400), low = new Size(400, 200);
ShowBloom("倍率0.5", low, screen, false);
ShowBloom("倍率0.5 Ignore", low, screen, true);
ShowBloom("倍率2", new Size(1600, 800), screen, false);
ShowBloom("倍率2 Ignore", new Size(1600, 800), screen, true);
ShowBloom("801×603", new Size(801, 603), screen, false);

Console.WriteLine("[バイキュービックを使う]");
ShowBicubic("広げる", low, screen);
ShowBicubic("縮める", new Size(1600, 800), screen);
ShowBicubic("同じ", screen, screen);
ShowBicubic("横だけ広げる", new Size(400, 800), screen);
ShowBicubic("縦だけ広げる", new Size(800, 200), screen);
ShowBicubic("縦だけ縮める", new Size(800, 800), screen);
ShowBicubic("横だけ縮める", new Size(1600, 400), screen);

static void ShowImage(string name, float[,] pixels, int width, int height)
{
    Console.WriteLine(name);
    Image result = Rescaler.Present(new Image(pixels),
        new Size(width, height));
    for (int y = height - 1; y >= 0; y--)
    {
        IEnumerable<string> row = Enumerable.Range(0, width).Select(x =>
            FormattableString.Invariant($"{result.Pixels[y, x]:F3}"));
        Console.WriteLine($" {string.Join(" ", row)}");
    }
}

static void ShowBloom(string name, Size buffer, Size output, bool ignore)
{
    Size size = Rescaler.GetBloomStart(buffer, output, ignore);
    Console.WriteLine($"{name}\n {size.Width}×{size.Height}");
}

static void ShowBicubic(string name, Size source, Size output)
{
    IEnumerable<string> uses = new[] { Off, UpOnly, Both }.Select(mode =>
        Rescaler.IsBicubic(mode, source, output) ? "○" : "×");
    Console.WriteLine($"{name} {string.Join("", uses)}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

enum Bicubic { Off, UpOnly, UpAndDown }

static class Rescaler
{
    // 1 ÷ 幅、1 ÷ 高さ、幅、高さの順
    public static Vector4 GetTexelSize(Size size)
    {
        // TODO: 読む画像の幅と高さから、四つの値を作る
        return new Vector4(0, 0, 0, 0);
    }

    static float Reinhard(float value) => value / (1 + value);

    // 表示先の index 番目の画素が、元の画像のどこに当たるか
    static float GetPosition(int index, int source, int output) =>
        (index + 0.5f) * source / output - 0.5f;

    public static Image Present(Image source, Size output)
    {
        int width = source.Width, height = source.Height;
        float[,] finished = new float[height, width];
        float[,] result = new float[output.Height, output.Width];
        // TODO: 全画素を Reinhard で仕上げてから、表示先の大きさで読む
        return new Image(result);
    }

    // buffer は途中の画像、output は表示先の大きさ
    public static Size GetBloomStart(Size buffer, Size output,
        bool ignoreRenderScale)
    {
        // TODO: 設定に合う画像の大きさを選び、縦横を半分にする
        return buffer;
    }

    public static bool IsBicubic(Bicubic mode, Size source, Size output)
    {
        // TODO: 大きさが変わるかと、広げる向きがあるかをモードに合わせる
        return mode != Bicubic.Off;
    }
}

// 明るさの画像。x は右へ、y は上へ増え、画素の真ん中が整数になる
record Image(float[,] Pixels)
{
    public int Width => Pixels.GetLength(1);
    public int Height => Pixels.GetLength(0);

    // 画像の外の番号では、端の画素を読む
    float Get(int x, int y) =>
        Pixels[Math.Clamp(y, 0, Height - 1), Math.Clamp(x, 0, Width - 1)];

    public float Read(float x, float y)
    {
        int left = (int)MathF.Floor(x), bottom = (int)MathF.Floor(y);
        // TODO: 横の二色を混ぜた値を上下で作り、縦にも混ぜる
        return Get(left, bottom);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Size(int Width, int Height);
record struct Vector4(float X, float Y, float Z, float W);
