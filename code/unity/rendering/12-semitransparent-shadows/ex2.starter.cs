Material material = new Material();
Show("Opaque", material);
material.SetRenderingMode(RenderingMode.Cutout);
Show("Cutout", material);
material.SetRenderingMode(RenderingMode.Fade);
material.SetShadowMode(ShadowMode.Semitransparent);
Show("Fade Semi", material);
material.SetShadowMode(ShadowMode.Cutout);
Show("Fade Cutout", material);
material.SetShadowMode(ShadowMode.Off);
Show("Fade Off", material);
material.SetRenderingMode(RenderingMode.Transparent);
Show("Transparent Off", material);
material.SetShadowMode(ShadowMode.Semitransparent);
Show("Transparent Semi", material);
material.SetShadowMode(ShadowMode.Off);
material.SetShadowMode(ShadowMode.Cutout);
Show("影を Off→Cutout", material);
material.SetShadowMode(ShadowMode.Off);
material.SetRenderingMode(RenderingMode.Cutout);
Show("Off から Cutout", material);
material.SetRenderingMode(RenderingMode.Fade);
material.SetShadowMode(ShadowMode.Off);
material.SetRenderingMode(RenderingMode.Opaque);
Show("Off から Opaque", material);
material.SetRenderingMode(RenderingMode.Fade);
material.SetShadowMode(ShadowMode.Semitransparent);
material.SetRenderingMode(RenderingMode.Cutout);
Show("Semi から Cutout", material);
material.SetRenderingMode(RenderingMode.Opaque);
Show("Semi から Opaque", material);
material.SetRenderingMode(RenderingMode.Fade);
Show("Fade に戻す", material);

foreach (float alpha in new[] { 0.25f, 0.3f, 0.5f })
{
    Console.WriteLine(FormattableString.Invariant($"[ぼかす α {alpha}]"));
    var columns = Enumerable.Range(4, 4);
    Console.WriteLine("前 " + string.Join(" ",
        columns.Select(x => material.StopsLight(alpha, x, 4) ? 16 : 0)));
    Console.WriteLine("後 " + string.Join(" ",
        columns.Select(x => material.GetSoftWeight(alpha, x, 4))));
}

Console.WriteLine("[しきい値と同じ α]");
Console.WriteLine($"点の影 {Count(material, 0.28125f)}");
material.SetShadowMode(ShadowMode.Cutout);
Console.WriteLine($"切り抜き {Count(material, 0.5f)}");

static void Show(string name, Material material)
{
    Console.WriteLine($"[{name}]");
    int keyword = material.SemitransparentShadows ? 1 : 0;
    int pass = material.ShadowCasterPass ? 1 : 0;
    Console.WriteLine($"キー {keyword} パス {pass}");
    Console.WriteLine(
        $"止める {Count(material, 0.3f)} {Count(material, 0.8f)}");
}

// 16 画素のうち、光を止める画素の数
static int Count(Material material, float alpha)
{
    int count = 0;
    for (int i = 0; i < 16; i++)
        if (material.StopsLight(alpha, i % 4, i / 4)) count++;
    return count;
}

enum RenderingMode { Opaque, Cutout, Fade, Transparent }
enum ShadowMode { Semitransparent, Cutout, Off }

class Material
{
    static readonly int[] bayer4x4 =
        { 0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5 };
    const float cutoff = 0.5f;

    RenderingMode mode = RenderingMode.Opaque;
    public bool SemitransparentShadows { get; private set; }
    public bool ShadowCasterPass { get; private set; } = true;

    // x と y は、画素の番号。0 以上
    static float GetThreshold(int x, int y) =>
        (bayer4x4[y % 4 * 4 + x % 4] + 0.5f) / 16;

    public void SetShadowMode(ShadowMode shadows)
    {
        // TODO: 影の種類に、キーワードとパスをそろえる

    }

    public void SetRenderingMode(RenderingMode value)
    {
        // TODO: 描画モードを覚え、透けない物ではパスをまた動かす
        mode = value;
    }

    // 影の画像の 1 画素で、光を止めるか
    public bool StopsLight(float alpha, int x, int y)
    {
        // TODO: パス、描画モード、キーワードの順に調べて決める
        return alpha - cutoff >= 0;
    }

    // 3 × 3 画素のうち、光を止めた画素の重みの合計。最大 16
    public int GetSoftWeight(float alpha, int x, int y)
    {
        int sum = 0;
        // TODO: 周りの画素を一つずつ調べ、止めた画素の重みを足す
        if (StopsLight(alpha, x, y)) sum = 16;
        return sum;
    }
}
