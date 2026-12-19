Texture[] tiles =
{
    new Texture(true, (0.2f, 0.8f, 0.1f), (0.4f, 0.6f, 0)),   // 草
    new Texture(true, (0.9f, 0.7f, 0.5f), (1, 0.85f, 0.4f)),  // 砂
    new Texture(true, (0.1f, 0.3f, 0.9f), (0, 0.5f, 0.7f)),   // 水
    new Texture(true, (0.5f, 0.4f, 0.6f), (0.3f, 0.2f, 0.1f)) // 岩
};
Texture first = new Texture(false, (0.2f, 0.3f, 0.1f), (0.75f, 0.5f, 0.25f));
Texture second = new Texture(false, (0, 0, 0), (0, 1, 0));

// 模様にだけ使う Tiling と Offset
float tiling = 3, offset = 0.25f;
foreach (bool linear in new[] { false, true })
{
    Console.WriteLine(linear ? "[Linear]" : "[Gamma]");
    Show(first, 0.1f, linear);
    Show(first, 0.8f, linear);
    Show(second, 0.45f, linear);
    Show(second, 0.6f, linear);
}

void Show(Texture splatMap, float u, bool linear)
{
    Splatting shader = new Splatting(splatMap, tiles, tiling, offset, linear);
    var (color, weights) = shader.Shade(u);
    // 割合は色空間で変わらないので、Gamma のときだけ出す
    if (!linear)
    {
        Print($"割合 {weights[0]:F3} {weights[1]:F3}");
        Print($"     {weights[2]:F3} {weights[3]:F3}");
    }
    Print($"u {u} {color.r:F3} {color.g:F3} {color.b:F3}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

class Splatting(Texture splatMap, Texture[] tiles, float tiling, float offset,
    bool linear)
{
    static float[] GetWeights((float r, float g, float b) splat)
    {
        float[] weights = { splat.r, splat.g, splat.b, 0 };
        weights[3] = Math.Clamp(1 - splat.r - splat.g - splat.b, 0, 1);
        float sum = weights[0] + weights[1] + weights[2] + weights[3];
        for (int i = 0; i < weights.Length; i++) weights[i] /= sum;
        return weights;
    }

    (float r, float g, float b) Read(Texture texture, float u)
    {
        var (r, g, b) = texture.Load(u);
        if (linear && texture.IsColor)
            return (ToLinear(r), ToLinear(g), ToLinear(b));
        return (r, g, b);
    }

    public ((float r, float g, float b) color, float[] weights) Shade(float u)
    {
        float[] weights = GetWeights(Read(splatMap, u));
        (float r, float g, float b) color = (0, 0, 0);
        for (int i = 0; i < tiles.Length; i++)
        {
            var tile = Read(tiles[i], u * tiling + offset);
            color.r += tile.r * weights[i];
            color.g += tile.g * weights[i];
            color.b += tile.b * weights[i];
        }
        return (color, weights);
    }

    // sRGB の値を、光の量に比例する値に直す
    static float ToLinear(float x) =>
        x <= 0.04045f ? x / 12.92f : MathF.Pow((x + 0.055f) / 1.055f, 2.4f);
}

// 左右の 2 画素だけの画像。IsColor が false なら、色でなくデータ
class Texture(bool isColor, (float, float, float) left,
    (float, float, float) right)
{
    public bool IsColor => isColor;

    // Repeat と Point で読む
    public (float r, float g, float b) Load(float u) =>
        u - MathF.Floor(u) < 0.5f ? left : right;
}
